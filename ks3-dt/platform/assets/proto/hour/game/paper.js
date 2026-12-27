/* CUT PAPER. Every person is a set of straight-edged paper shapes with a white cut edge and a shadow. No round faces. */
function pp(p,c,e){function path(){x.beginPath();for(var i=0;i<p.length;i+=2)i?x.lineTo(p[i],p[i+1]):x.moveTo(p[i],p[i+1]);x.closePath();}
 x.lineJoin='miter';x.miterLimit=3;x.save();x.translate(2.5,4);path();x.fillStyle='rgba(40,25,70,.2)';x.fill();x.restore();path();if(e!==0){x.strokeStyle='#fff';x.lineWidth=e||4;x.stroke();}x.fillStyle=c;x.fill();}
function limb(a,b,c,d,w,k,e){var l=Math.hypot(c-a,d-b)||1,u=(d-b)/l*w/2,v=-(c-a)/l*w/2;pp([a+u,b+v,c+u*.8,d+v*.8,c-u*.8,d-v*.8,a-u,b-v],k,e);}
function slab(a,b,w,h,c,t){t=t||0;pp([a+t,b,a+w-t,b+t*.6,a+w,b+h,a,b+h-t*.4],c);}
/* skin, hair, top, legs, height, hair shape */
var FOLK=[['#f4c9a4','#c9ced6','#e64980','#5f3dc4',.93,'bun'],['#f1b98a','#e9ecef','#1c7ed6','#495057',1,'bald'],['#ffd8b1','#d9480f','#f59f00','#1864ab',.86,'tail'],['#a86b3c','#2b2b3a','#2b8a3e','#343a40',1.04,'flat'],['#f1c7a0','#8a4b2a','#7048e8','#a61e4d',.97,'bob'],['#f6d3b5','#f1f3f5','#c92a2a','#5c3a12',.94,'cap'],['#ffd8b1','#4a2c17','#12b886','#364fc7',.66,'spike'],['#8d5524','#3a1f14','#d6336c','#0b7285',.96,'zig'],['#c68642','#1b1b1b','#0b7285','#212529',1.05,'beard'],['#f4c9a4','#862e9c','#e8590c','#2b2f4a',.95,'crop']];
var GER=['#ffd8b1','#868e96','#ffd43b','#1864ab',1.06,'hat'],PRI=['#ffe0c7','#dee2e6','#9c36b5','#5f3dc4',1.04,'pile'],GIRL=['#ffd8b1','#7a3b12','#1971c2','#2b2f4a',.84,'plait'];
function hairBack(h,c){if(h==='bun')pp([-9,-187,8,-190,13,-176,-10,-174],c);if(h==='tail')pp([14,-172,36,-164,30,-122,18,-140],c);if(h==='bob')pp([-25,-172,24,-174,29,-126,-28,-124],c);if(h==='zig')pp([-32,-150,-24,-166,-28,-178,-12,-176,-4,-190,8,-178,24,-184,24,-168,34,-156,26,-142,31,-126,-27,-126],c);if(h==='pile')pp([-16,-198,12,-202,22,-184,10,-172,-18,-174],c);if(h==='plait'){pp([-24,-160,-14,-156,-24,-108,-34,-114],c);pp([24,-160,14,-156,24,-108,34,-114],c);}}
function hairTop(h,c){if(h==='hat'){pp([-23,-162,-17,-184,17,-185,23,-163],'#1864ab');pp([-26,-160,40,-164,38,-155,-26,-153],'#0b4884');return;}if(h==='cap'){pp([-24,-163,-14,-181,18,-180,22,-164,38,-160,36,-155,-24,-156],'#2b8a3e');pp([-17,-140,17,-140,9,-119,-8,-118],c);return;}
 if(h==='bald'){pp([-24,-158,-17,-160,-17,-142,-23,-140],c,2);pp([24,-158,17,-160,17,-142,23,-140],c,2);pp([-12,-138,0,-142,12,-138,10,-133,-10,-133],c,0);return;}
 if(h==='flat')pp([-21,-160,-21,-186,20,-188,21,-160,0,-164],c);else if(h==='spike')pp([-22,-156,-26,-176,-14,-170,-10,-188,0,-174,10,-189,13,-171,26,-178,21,-155,2,-163],c);else pp([-22,-154,-20,-174,-4,-181,17,-177,23,-154,8,-165],c);
 if(h==='beard')pp([-20,-146,-11,-140,11,-140,20,-146,12,-121,-8,-120],c,2);}
/* o: walk 0..1, fold, coat, up (hand up), press, wide, cross, happy, look, board */
function person(f,a,fy,o){o=o||{};if(typeof f==='number')f=FOLK[f];var t=S.t,h=f[5],st=o.walk?Math.sin(t*11+a*0)*15:0,bob=o.walk?-Math.abs(Math.cos(t*11))*4:Math.sin(t*1.7+f[4]*30)*1.2,k=f[4]*(o.s||1),tap=o.cross&&!o.walk?Math.max(0,Math.sin(t*13))*5:0;
 x.save();x.translate(a,fy);x.fillStyle='rgba(40,25,70,.16)';x.beginPath();x.moveTo(-34*k,0);x.lineTo(0,-6*k);x.lineTo(38*k,1);x.lineTo(4,8*k);x.fill();x.scale(k*(o.flip?-1:1),k);
 var top=o.coat?'#343a5c':f[2];
 if(o.duck){[-1,1].forEach(function(q){limb(q*8,-14,q*30+st*.4,-22,13,f[3]);limb(q*30+st*.4,-22,q*24+st*.6,-5,11,f[3]);});x.translate(0,56);x.scale(1,.94);}
 else [-1,1].forEach(function(q){var fx1=q*10+q*st;limb(q*9,-72,fx1,-8,13,f[3]);pp([fx1-7,-9,fx1+8,-9,fx1+17,-1-(q>0?tap:0),fx1-7,0],'#2b1a3a',3);});
 x.translate(0,bob);hairBack(h,f[1]);
 if(!o.fold&&!o.up)limb(-20,-120,o.hold?-8:o.walk?-24-st*.8:-31,o.hold?-136:-78,11,top);if(o.up)limb(-20,-120,-30,-80,11,top);
 if(f===PRI||h==='bun')pp([-20,-130,20,-131,33,-52,-33,-50],top);else pp([-22,-130,22,-131,25,-64,-26,-62],top);
 if(o.coat){pp([-25,-131,-3,-131,-7,-42,-33,-40],'#343a5c');pp([25,-131,3,-131,8,-41,33,-42],'#2b2f4a');}else if(f===GER)pp([-22,-104,24,-108,24,-96,-24,-92],'#e8590c',0);else if(h==='plait')pp([-22,-106,23,-109,23,-99,-23,-96],'#ffd43b',0);
 if(o.board){x.save();x.translate(24,-86);x.rotate(.16);pp([-19,-26,21,-26,21,26,-19,26],'#fff');for(var i=0;i<16;i++)if((i+(i>>2))%2){x.fillStyle='#2b1a3a';x.fillRect(-17+i%4*9.2,-23+(i>>2)*11.6,9.2,11.6);}x.restore();}
 if(o.fold){limb(-22,-118,13,-94,12,top);limb(22,-118,-13,-92,12,top);pp([10,-98,19,-96,17,-88,9,-90],f[0],2);}
 else if(o.up){limb(20,-120,32+Math.sin(t*5)*2,-184,11,top);pp([26,-186,38,-188,40,-201,28,-202],f[0],3);}
 else if(o.press){var w9=o.work?Math.sin(t*26)*9:0;limb(20,-120,42,-104+w9,11,top);pp([39,-110+w9,51,-109+w9,51,-98+w9,39,-97+w9],f[0],3);if(o.card){pp([40,-138,82,-141,83,-111,41,-109],'#fff');tx(o.card,61,-124,15,'#2b8a3e');}}else{var hx=o.walk?24+st*.8:o.board?34:31;limb(20,-120,hx,-78,11,top);pp([hx-5,-79,hx+5,-79,hx+4,-69,hx-5,-68],f[0],2);}
 pp([-6,-135,6,-135,7,-125,-7,-125],f[0],0);pp([-15,-172,14,-174,22,-153,9,-127,-8,-126,-21,-151],f[0]);
 x.fillStyle='rgba(180,80,50,.2)';x.beginPath();x.moveTo(3,-173);x.lineTo(14,-174);x.lineTo(22,-153);x.lineTo(9,-127);x.fill();
 hairTop(h,f[1]);mug(o,f);x.restore();}
function mug(o,f){var l=(o.look||0)*2.5,bl=Math.sin(S.t*.9+f[4]*70)>.985;[-1,1].forEach(function(q){var a=q*8+l,b=-150,w=o.wide?5.6:4.2,h=bl?.8:o.wide?6.5:4.6;if(f===PRI){x.strokeStyle='#c2255c';x.lineWidth=2.6;x.strokeRect(a-7,b-7,14,13);}x.fillStyle='#fff';x.beginPath();x.moveTo(a-w-1.5,b);x.lineTo(a,b-h-1);x.lineTo(a+w+1.5,b);x.lineTo(a,b+h+1);x.fill();x.fillStyle='#1d1230';x.fillRect(a-2+l*.4,b-Math.min(h,3),4.4,Math.min(h,3)*2);
  x.strokeStyle='#1d1230';x.lineWidth=2.6;x.beginPath();if(o.cross){x.moveTo(q*3+l,b-5);x.lineTo(q*14+l,b-11);}else{x.moveTo(q*4+l,b-(o.wide?13:9));x.lineTo(q*13+l,b-(o.wide?12:9));}x.stroke();});
 x.fillStyle='rgba(120,50,30,.45)';x.beginPath();x.moveTo(l,-149);x.lineTo(l+4,-141);x.lineTo(l-1,-141);x.fill();x.fillStyle='#8a1c3a';x.beginPath();if(o.wide){x.moveTo(l-4,-134);x.lineTo(l,-139);x.lineTo(l+5,-134);x.lineTo(l,-129);}else if(o.cross){x.moveTo(l-7,-132);x.lineTo(l,-136);x.lineTo(l+8,-133);x.lineTo(l,-133.5);}else{x.moveTo(l-8,-138);x.lineTo(l+8,-138);x.lineTo(l,-131);}x.fill();}
/* how long before this one gives up */
function pat(a,b,p){var c=p>.6?'#2b8a3e':p>.35?'#f08c00':'#e03131';pp([a-26,b,a+26,b-1,a+26,b+9,a-26,b+9],'#fff',0);x.fillStyle=c;x.fillRect(a-24,b+1.5,48*Math.max(0,Math.min(1,p)),6);}
/* the hall: bright wall, evening windows, chessboard floor, the clock that runs to nine */
function hall(o){o=o||{};var fl=o.fl||300,m=S.clk||0,k=Math.max(0,Math.min(1,m/180));x.fillStyle='#ffe066';x.fillRect(0,0,W,379);x.fillStyle='#ffd43b';for(var i=0;i<W;i+=96){x.beginPath();x.moveTo(i,0);x.lineTo(i+46,0);x.lineTo(i+38,fl);x.lineTo(i-8,fl);x.fill();}
 (o.win||[[60,40],[1010,30]]).forEach(function(w){pp([w[0],w[1],w[0]+112,w[1]-3,w[0]+110,w[1]+120,w[0]+2,w[1]+118],['#74c0fc','#4c6ef5','#3b2f7a','#241c52'][Math.min(3,Math.floor(k*4))],8);x.fillStyle='#fff';x.fillRect(w[0]+53,w[1],6,118);x.fillRect(w[0],w[1]+56,110,6);if(k>.3)pp([w[0]+74,w[1]+14,w[0]+90,w[1]+18,w[0]+86,w[1]+34,w[0]+70,w[1]+30],'#fff3bf',0);});
 x.fillStyle='#e8590c';x.fillRect(0,fl-9,W,9);for(var r=0;r<6;r++)for(i=-2;i<22;i++){var y0=fl+[0,14,33,58,90,134][r],y1=fl+[14,33,58,90,134,190][r],f=function(c,y){return 683+(c-10)*(64+(y-fl)*.62);};x.fillStyle=(i+r)%2?'#fff':'#7950f2';x.beginPath();x.moveTo(f(i,y0),y0);x.lineTo(f(i+1,y0),y0);x.lineTo(f(i+1,y1),y1);x.lineTo(f(i,y1),y1);x.fill();}
 if(S.party)for(i=0;i<26;i++){x.save();x.translate((i*211)%1366,(i*47+S.t*34)%(o.top||110));x.rotate(S.t+i);x.fillStyle=['#ff6b6b','#fff','#69db7c','#4dabf7','#da77f2'][i%5];x.fillRect(-5,-4,11,7);x.restore();}
 clockFace(o.clk||[1304,52,42]);}
function clockFace(c){var m=S.clk||0,left=180-m,hot=left<=10,q=[];for(var i=0;i<12;i++){var r=c[2]+(hot?Math.sin(S.t*9)*2:0);q.push(c[0]+Math.sin(i*Math.PI/6+.26)*r,c[1]-Math.cos(i*Math.PI/6+.26)*r);}pp(q,hot?'#ffc9c9':'#fff',7);x.strokeStyle='#e03131';x.lineWidth=c[2]*.16;x.beginPath();x.arc(c[0],c[1],c[2]*.8,Math.PI-.5,Math.PI-.02);x.stroke();tx('9',c[0]-c[2]*.55,c[1]+2,c[2]*.4,'#e03131');tx('12',c[0],c[1]-c[2]*.58,c[2]*.32);tx('6',c[0],c[1]+c[2]*.6,c[2]*.32);tx('3',c[0]+c[2]*.6,c[1]+2,c[2]*.32);
 [[(6+m/60)*Math.PI/6,.45,5],[m*Math.PI/30,.72,3.5]].forEach(function(h){x.strokeStyle='#1d1230';x.lineWidth=h[2];x.lineCap='round';x.beginPath();x.moveTo(c[0],c[1]);x.lineTo(c[0]+Math.sin(h[0])*c[2]*h[1],c[1]-Math.cos(h[0])*c[2]*h[1]);x.stroke();});}
