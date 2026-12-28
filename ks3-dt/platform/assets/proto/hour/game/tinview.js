/* The biscuit tin, drawn. Mrs Pringle hums while she reads. When the humming stops, everybody must stand still. */
var TV=null,TUNE=[392,440,494,440,392,330,349,392];
function tinBox(H,o,i,y){boxOne({cfg:{hard:0},st:'play',p:-1,copy:-1,said:null,moving:function(){return o.mv;}},{who:o.who,x:o.x,y:y,up:o.up||0,lit:0,sn:0},i);}
function drawTin(H,live){var t=S.t,left=Math.max(0,H.T-H.t),hot=left<13;S.clk=150+30*Math.min(1,H.t/H.T);hall({fl:190,win:[[250,84],[560,60]]});
 var red=H.st==='look';if(red){x.fillStyle='rgba(224,49,49,.13)';pp([1150,150,1150,190,60,372,60,215],'rgba(224,49,49,.16)',0);}
 /* Kit and the plate */
 person(6,44,292,{s:.95,happy:1,up:TV.yay>t});limb(84,300,84,322,8,'#8a5a2b');pp([30,290,138,290,126,302,42,302],'#fff',3);for(var i=0;i<Math.min(18,H.got);i++)E('🍪',46+(i%6)*15,285-Math.floor(i/6)*11,17);
 H.rv.forEach(function(r,n){if(r.n){var bx=752+n*138;pp([bx-64,132,bx+64,132,bx+64,160,bx-64,160],'#fff',0);tx(BoxM[r.who].n+': '+r.n+' home',bx,146,16,'#2b1a0a');}});
 /* the table, the tin, Mrs Pringle on her chair */
 pp([1098,238,1192,238,1192,248,1098,248],'#8a5a2b',4);limb(1108,248,1106,300,8,'#8a5a2b');limb(1182,248,1184,300,8,'#8a5a2b');
 pp([1112,196,1176,196,1172,238,1116,238],'#1971c2',4);tx('TIN',1144,219,17,'#fff');for(i=0;i<Math.min(6,Math.ceil(H.tin/4));i++)E('🍪',1122+(i%3)*21,193-Math.floor(i/3)*10,20);
 pp([1222,206,1296,206,1296,296,1284,296,1284,250,1234,250,1234,296,1222,296],'#c2255c',4);
 person(PRI,1256,300+(H.st==='warn'?-3:0),{s:.92,flip:red||H.st==='warn'&&Math.sin(t*26)>.3,wide:red,cross:red,look:red?-1:1});
 if(H.st==='away')bub(['La la la…','Hum, hum…','Dum de dum…'][H.looks%3],1196,96,130,17,1240,138);else if(H.st==='warn')bub('Hmm?',1190,92,130,24,1240,138);else bub(TV.cry||'Who is there?',1180,92,170,19,1240,138);
 /* the other boxes, then hers */
 H.rv.forEach(function(r,n){var y=226+n*24;tinBox(H,{who:r.who,x:r.x,up:r.out>0?1:0,mv:Math.abs(r.v)>1&&live},n,y);if(r.has&&!r.out)E('🍪',r.x,y-112,22);});
 var y=336,sl=H.v/230;x.save();x.translate(H.x,y);if(!H.dir&&Math.abs(H.v)>16)x.transform(1,0,-sl*.22,1,0,0);x.translate(-H.x,-y);
 for(i=0;i<H.carry;i++)E('🍪',H.x-sl*i*5+Math.sin(t*9+i)*Math.abs(sl)*3,y-112-i*13,26);
 tinBox(H,{who:GIRL,x:H.x,up:H.out>0?1:0,mv:Math.abs(H.v)>16},4,y);x.restore();
 if(!(H.out>0)){pp([H.x-24,y-2,H.x+24,y-2,H.x+24,y+18,H.x-24,y+18],'#1864ab',0);tx('You',H.x,y+8,15,'#fff');}
 if(H.pick>0){x.strokeStyle='#2f9e44';x.lineWidth=8;x.beginPath();x.arc(H.x,y-58,46,-1.57,-1.57+6.28*H.pick/.5);x.stroke();}
 /* the three boards */
 board9(660,186,'Biscuits home: '+H.got,'',18);board9(856,150,'Lives: '+H.lives,H.lives<2?'red':'',18);board9(1016,150,Math.ceil(left)+(Math.ceil(left)===1?' second':' seconds'),hot?'red':'',18);fxs();}
function evTin(H,v){var k=v[0],n=v[1];
 if(k==='warn'){TV.cry=['Who is there?','Did that box move?','I heard feet.','How many boxes were there?'][Math.floor(Math.random()*4)];snd(200,.12,'square',.09);job('The humming has stopped!','Let go. Stand still.');}
 else if(k==='look')snd(160,.35,'sawtooth',.1,120);
 else if(k==='back'||k==='fake'){snd(520,.1,'triangle',.08);tellTin(H);}
 else if(k==='pick'){snd(500+n*70,.08,'triangle',.12);if(n===4)job('Four biscuits! Your box is heavy now.','A heavy box takes longer to stop.');}
 else if(k==='home'){TV.yay=S.t+1.4;fx('+'+n,110,250,'#2b8a3e');snd(660,.12,'triangle',.14);setTimeout(function(){snd(880,.25,'triangle',.14);},110/SP);tellTin(H);}
 else if(k==='rival'){fx('Got '+BoxM[n].n+'!',H.rv.filter(function(r){return r.who===n;})[0].x,130,'#c92a2a');snd(300,.3,'square',.1,150);S.shake=.25;}
 else if(k==='caught'){S.shake=.5;snd(320,.6,'sawtooth',.13,90);job('Mrs Pringle saw your box move!',n?'She put '+n+(n===1?' biscuit':' biscuits')+' back in the tin.':H.lives?'Go back to the start and try again.':'That was your last life.');}
 else if(k==='again')tellTin(H);else if(k==='bell'){snd(880,.6,'sine',.15);job('Time is up!','');}else if(k==='empty')job('The tin is empty!','');}
function tellTin(H){if(H.carry)job('Bring the biscuits home to Kit.','They only count when you get there.');else job('Creep to the tin while she hums.','Hold the RIGHT arrow. Let go when the humming stops.');}
function helpTin(H){var b=[Math.max(4,H.x-62),222,124,132];
 if(H.out>0)return{box:b,r:0,t:'Wait. You will start again beside Kit.'};
 if(H.st!=='away')return{box:b,r:1,dir:0,t:'Let go of every key. Stand still until she hums again.'};
 if(H.carry&&(H.carry>=4||!H.atTin()||H.T-H.t<9||H.tin<=0))return{box:b,r:1,dir:-1,track:1,t:'Hold the LEFT arrow to take the biscuits home. Let go when she stops humming.'};
 if(H.atTin())return{box:b,r:1,dir:0,hold:1,t:'Hold SPACE to take biscuits. Let go when she stops humming. Too many make the box slow.'};
 return{box:b,r:1,dir:1,track:1,t:'Hold the RIGHT arrow to creep to the tin. Let go when she stops humming.'};}
function pilotTin(H){var q=PILOT.q,P=TV.bot;if(H.st!==P.st){P.st=H.st;if(H.st!=='look')P.at=S.t;if(H.st==='warn')P.miss=Math.random()<(PILOT.lose?1:q?.03:.08);}var late=S.t-P.at<(q?.3:.5),h=helpTin(H);
 if(H.st!=='away'&&!late&&!P.miss||H.st==='away'&&late&&H.looks){H.dir=0;H.hold=false;return;}
 if(H.carry>=(q?4:3)||H.carry&&P.home){P.home=1;H.dir=-1;H.hold=false;}else{H.dir=H.st==='away'?h.dir||0:P.miss||late?(H.carry?-1:H.atTin()?0:1):0;H.hold=!!h.hold;}if(!H.carry)P.home=0;}
async function tin9(lv){var H=Tin({lv:lv,who:people9().filter(function(i){return i!==6;}).slice(0,3)}),st=H.step,nt=0;TV={cry:'',yay:0,bot:{st:'',at:0}};if(!BX)BX={over:-1,say:[],w:0};BX.over=-1;
 H.step=function(d){if(!window.PILOT){H.dir=(KEY.ArrowRight?1:0)-(KEY.ArrowLeft?1:0);H.hold=!!KEY.Space;}st(d);if(H.st==='away'&&H.t>nt){nt=H.t+.27;snd(TUNE[Math.floor(H.t/.27)%8],.16,'sine',.05);}};
 await owngame({G:H,wide:600,job:['Creep to the tin while she hums.','Hold the RIGHT arrow. Let go when the humming stops.'],draw:function(l){drawTin(H,l);},ev:function(v){evTin(H,v);},at:helpTin,pilot:pilotTin,linger:1.2});
 H.rival=H.rv.slice().sort(function(a,b){return b.n-a.n;})[0];S.lastin=H;return H.got;}
