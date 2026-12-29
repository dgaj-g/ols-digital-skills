/* clay.js: the clay film set. The set, her character (posable), Gulp, his swallowed friends and the props. */
var T3=THREE;T3.ColorManagement.legacyMode=false;T3.ColorManagement.enabled=true;var CW=1366,CH=379,V3=function(x,y,z){return new T3.Vector3(x,y,z||0);};
var Clay=(function(){
 var r,sc,cam,sun,hemi,bump,S=new T3.SphereGeometry(1,28,20),SL=new T3.SphereGeometry(1,16,12),CAP=new T3.CapsuleGeometry(1,1,5,12),HEMI=new T3.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),CYL=new T3.CylinderGeometry(1,1,1,28),BOX=new T3.BoxGeometry(1,1,1),CONE=new T3.ConeGeometry(1,1,20),TOR=new T3.TorusGeometry(1,.28,10,24);
 var mats={},dirty=1,sets={},cur='';
 function print(){var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d'),sd=7,R=function(){sd=(sd*16807)%2147483647;return sd/2147483647;};x.fillStyle='#808080';x.fillRect(0,0,256,256);
  for(var i=0;i<70;i++){var px=R()*256,py=R()*256,q=12+R()*34,g=x.createRadialGradient(px,py,0,px,py,q),k=R()>.5?255:0;g.addColorStop(0,'rgba('+k+','+k+','+k+',.3)');g.addColorStop(1,'rgba('+k+','+k+','+k+',0)');x.fillStyle=g;x.fillRect(0,0,256,256);}
  for(i=0;i<8;i++){px=R()*256;py=R()*256;x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=1.4;for(k=3;k<22;k+=3.4){x.beginPath();x.ellipse(px,py,k,k*1.3,i,0,5);x.stroke();}}
  var t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;return t;}
 function M(h){return mats[h]||(mats[h]=new T3.MeshStandardMaterial({color:h,roughness:.6,bumpMap:bump,bumpScale:.05}));}
 function own(h){return new T3.MeshStandardMaterial({color:h,roughness:.6,bumpMap:bump,bumpScale:.05});}
 function put(par,g,h,p,s,rot){var o=new T3.Mesh(g,typeof h==='string'?M(h):h);o.position.set(p[0],p[1],p[2]||0);if(s)o.scale.set(s[0],s[1],s[2]);if(rot)o.rotation.set(rot[0],rot[1],rot[2]);o.castShadow=true;o.receiveShadow=true;par.add(o);return o;}
 function init(cv){try{if(/flat/.test(location.search))throw 0;r=new T3.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});}catch(e){r=window.Flat(cv);}cv.addEventListener('webglcontextrestored',function(){setTimeout(function(){Clay.touch();},0);});r.setClearColor('#ff9fb6');r.setPixelRatio(Math.min(2,Math.max(1,window.devicePixelRatio||1)));r.setSize(CW,CH+2*EX,false);r.shadowMap.enabled=true;r.shadowMap.type=T3.PCFSoftShadowMap;r.outputEncoding=T3.sRGBEncoding;
  bump=print();sc=new T3.Scene();cam=new T3.PerspectiveCamera(22,CW/CH,.1,120);cam.position.set(0,3.3,17);cam.lookAt(0,1.95,0);cam.userData.x=0;
  hemi=new T3.HemisphereLight('#ffffff','#e9c7a4',.62);sc.add(hemi);sun=new T3.DirectionalLight('#fff6e6',.6);sun.position.set(-5,10,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-14,right:14,top:9,bottom:-4});sun.shadow.radius=4;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sc.add(sun);sc.add(sun.target);
  makeSets();}
 /* slow machine: smaller picture first, then no shadows */
 function tune(){if(r.flat)return 0;var gl=r.getContext(),px=new Uint8Array(4),t=performance.now();for(var i=0;i<4;i++){r.render(sc,cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}t=(performance.now()-t)/4;if(t>24){r.setPixelRatio(1);r.setSize(CW,CH+2*EX,false);if(t>120)r.shadowMap.enabled=false;}return t;}
 function flower(g,x,z,h,k){put(g,CYL,'#4cae6c',[x,.55*k,z],[.07,1.1*k,.07]);for(var i=0;i<6;i++){var a=i*1.047;put(g,SL,h,[x+Math.cos(a)*.3*k,1.2*k+Math.sin(a)*.3*k,z],[.21*k,.21*k,.13]);}put(g,SL,'#fff3b0',[x,1.2*k,z+.1],[.18*k,.18*k,.13]);}
 function big(o,h){o.material=mats['big'+h]||(mats['big'+h]=new T3.MeshStandardMaterial({color:h,roughness:.7}));o.castShadow=false;return o;}
 function cloud(g,x,y,k){big(put(g,S,'#ffffff',[x,y,-4.1],[1.3*k,.45*k,.35]),'#ffffff');big(put(g,S,'#ffffff',[x+.6*k,y+.32*k,-4],[.75*k,.48*k,.35]),'#ffffff');}
 function base(name,wall,floor){var g=new T3.Group();sc.add(g);g.visible=false;sets[name]=g;big(put(g,BOX,floor,[0,-.3,6],[90,.6,24]),floor);big(put(g,BOX,wall,[0,6,-5.2],[90,16,.4]),wall);return g;}
 function makeSets(){var g=base('garden','#aee4ff','#8fe0a8'),i;cloud(g,-8.4,4.6,1);cloud(g,-2,5.1,1.2);cloud(g,8.4,4.7,1);big(put(g,S,'#a5ecb9',[-9,-.6,-4],[4,2,.8]),'#a5ecb9');big(put(g,S,'#93e2ab',[3,-.8,-4.2],[6,2.2,.8]),'#93e2ab');flower(g,-10.6,-2,'#ff8fc0',1);flower(g,-9.5,-2.6,'#ffc145',.8);flower(g,10.7,-2.2,'#c7a2ff',1);
  g=base('stage','#ffd0dc','#f2b97f');for(i=0;i<16;i++){if(i>3&&i<12)continue;put(g,CAP,i%2?'#ff6f91':'#ff8aa6',[-11.6+i*1.55,8,-3.6],[.8,6,.5]);}for(i=0;i<9;i++)big(put(g,S,'#ff6f91',[-12+i*3,5.6,-3],[1.8,.75,.5]),i%2?'#ff6f91':'#ff8aa6');for(i=0;i<7;i++)put(g,SL,'#fff3b0',[-7.5+i*2.5,.12,2.6],[.24,.24,.24]);
  g=base('kitchen','#fff0c2','#f7c9a9');for(i=0;i<20;i++)for(var j=0;j<2;j++)put(g,BOX,(i+j)%2?'#ffe08f':'#fff8e0',[-14.2+i*1.5,1+j*1.5,-4.9],[1.42,1.42,.1]);put(g,CYL,'#7cc8f2',[-10.4,.8,-2.6],[.8,1.6,.8]);put(g,TOR,'#7cc8f2',[-9.4,.85,-2.6],[.42,.42,.42]);put(g,CYL,'#ff9e80',[10.8,1,-2.6],[.75,2,.75]);put(g,S,'#ff9e80',[10.8,2.05,-2.6],[.78,.3,.78]);
  g=base('bedroom','#d9ccff','#bfe3ff');for(i=0;i<14;i++)put(g,SL,i%3?'#fff3b0':'#ffffff',[-11.5+i*1.8,4.4+Math.sin(i*2.3)*.8,-4.9],[.17,.17,.08]);put(g,S,'#fff3b0',[-9.4,4.9,-4.8],[.75,.75,.2]);for(i=0;i<4;i++)put(g,S,['#ffb3cc','#b8f2c9','#ffd9a0','#b8dcff'][i],[-8+i*5.4,-.2,-3.6],[2.3,1,.8]);
  g=base('table','#c4f1e4','#ffdca8');for(i=0;i<16;i++)put(g,CAP,['#ff8a80','#ffd166','#7cc8f2','#c7a2ff'][i%4],[-14+i*3.4,1.4,-4.3],[.34,1.3+(i%4)*.3,.34]);
  g=base('tummy','#ff9fb6','#ff9fb6');g.children[0].position.y=-6;for(i=0;i<9;i++)put(g,CAP,i%2?'#ff8aa6':'#ffb3c5',[-12+i*3,2,-4.2],[1.1,12,.7]);
  g=base('show','#ffe3a8','#f2b97f');for(i=0;i<16;i++){if(i>2&&i<13)continue;put(g,CAP,i%2?'#7b61ff':'#937dff',[-11.6+i*1.55,8,-3],[.8,6,.5]);}for(i=0;i<9;i++)big(put(g,S,'#7b61ff',[-12+i*3,5.6,-2.6],[1.8,.75,.5]),i%2?'#7b61ff':'#937dff');}
 /* a tall window sees more sky and more floor; the framing in the middle never changes */
 var EX=0;function tall(e){e=Math.max(0,Math.min(420,Math.round(e)));if(e===EX)return;EX=e;r.setSize(CW,CH+2*EX,false);if(EX)cam.setViewOffset(CW,CH,0,-EX,CW,CH+2*EX);else cam.clearViewOffset();cam.updateProjectionMatrix();dirty=1;}
 function set(n){Object.keys(sets).forEach(function(k){sets[k].visible=k===n;});cur=n;dirty=1;}
 function look(x){cam.position.x=x;cam.lookAt(x,1.95,0);sun.position.x=x-5;sun.target.position.x=x;dirty=1;}

 /* ---------- limbs ---------- */
 var UP=V3(0,1,0);function bone(o,a,b,w){var d=V3().subVectors(b,a),l=d.length();o.position.copy(a).addScaledVector(d,.5);o.scale.set(w,Math.max(.05,l/1.6),w);o.quaternion.setFromUnitVectors(UP,d.normalize());}
 function bend(a,b,l,s){var dx=b.x-a.x,dy=b.y-a.y,d=Math.min(l*2-.01,Math.hypot(dx,dy)||.01),h=Math.sqrt(Math.max(0,l*l-d*d/4));return V3((a.x+b.x)/2-dy/d*h*s,(a.y+b.y)/2+dx/d*h*s,.12);}

 /* ---------- her character ---------- */
 var LOOK={skin:0,body:0,hair:0,hc:0,eyes:0,top:0,extra:0};
 var SKIN=['#ffcfa3','#c98a5b','#8a5638','#8be0b4','#8cc9ff','#ff9fc4','#ffd45e','#c2a1ff'],TOP=['#ff6b6b','#ffa52e','#38c172','#3d9bff','#a56bff','#ff6fb0','#2fd0c8','#ffffff'],HC=['#d9480f','#4a2c1a','#ffcf40','#222034','#ff6fb0','#3d9bff','#38c172','#ffffff'];
 /* bits she slaps on herself: n name, w weight, o points outwards, m is a mouth, h uses the hair colour */
 var BIT=[{n:'Eye',w:1},{n:'Big eye',w:2},{n:'Sleepy eye',w:1},{n:'Red nose',w:1},{n:'Carrot nose',w:1},{n:'Pig nose',w:1},{n:'Big smile',w:1,m:1},{n:'Huge mouth',w:2,m:1},{n:'Tongue',w:1,m:1},{n:'Cat ear',w:1,o:1},{n:'Big ear',w:2,o:1},{n:'Curl',w:1,h:1},{n:'Spike',w:1,o:1,h:1},{n:'Hair bun',w:2,o:1,h:1},{n:'Crown',w:3,o:1},{n:'Bow',w:1},{n:'Moustache',w:1,h:1},{n:'Horn',w:2,o:1},{n:'Flower',w:1},{n:'Top hat',w:3,o:1},{n:'Star',w:1}];
 function bit(k,hr,mk,sk){var G=new T3.Group(),i;mk=mk||function(p,g,c,a,s,r){return put(p,g,c,a,s,r);};hr=hr||'#8a4b2a';function e(w,h){mk(G,SL,'#ffffff',[0,0,0],[w,h,.1]);mk(G,SL,'#22203a',[.02,-.01,.08],[w*.5,h*.52,.06]);}
  if(k===0)e(.17,.2);if(k===1)e(.27,.3);if(k===2){e(.18,.17);mk(G,SL,hr,[0,.09,.05],[.2,.1,.1]);}
  if(k===3)mk(G,SL,'#ff3b3b',[0,0,.06],[.14,.14,.14]);if(k===4)mk(G,CONE,'#ff8c1a',[.12,-.03,.16],[.09,.44,.09],[1.1,0,-.5]);if(k===5){mk(G,SL,'#ff9ec4',[0,0,.06],[.2,.14,.1]);[-1,1].forEach(function(s){mk(G,SL,'#a8325e',[s*.07,0,.15],[.035,.05,.03]);});}
  if(k===6){mk(G,SL,'#7a1638',[0,0,0],[.27,.12,.06]);mk(G,SL,'#ffffff',[0,.045,.045],[.22,.05,.04]);}if(k===7){mk(G,SL,'#7a1638',[0,0,0],[.3,.22,.07]);mk(G,SL,'#ff6f91',[0,-.1,.05],[.18,.08,.05]);[-1,1].forEach(function(s){mk(G,BOX,'#ffffff',[s*.06,.14,.06],[.1,.11,.05]);});}if(k===8){mk(G,SL,'#7a1638',[0,0,0],[.2,.09,.06]);mk(G,SL,'#ff5f8a',[.04,-.13,.07],[.1,.17,.05]);}
  if(k===9){mk(G,CONE,hr,[0,.16,0],[.18,.42,.12]);mk(G,CONE,'#ff9ec4',[0,.13,.07],[.1,.28,.08]);}if(k===10){mk(G,SL,sk||'#f2b48a',[0,.14,0],[.24,.28,.1]);mk(G,SL,'#ff9ec4',[0,.14,.07],[.14,.17,.06]);}
  if(k===11){mk(G,SL,hr,[0,0,0],[.22,.22,.22]);mk(G,SL,hr,[.13,.1,0],[.14,.14,.14]);}if(k===12)mk(G,CONE,hr,[0,.2,0],[.17,.56,.17]);if(k===13){mk(G,S,hr,[0,.24,0],[.3,.3,.3]);mk(G,SL,'#ff4d8d',[0,.03,0],[.2,.08,.2]);}
  if(k===14){mk(G,CYL,'#ffd43b',[0,.1,0],[.3,.2,.3]);for(i=0;i<5;i++)mk(G,CONE,'#ffd43b',[Math.cos(i*1.257)*.25,.3,Math.sin(i*1.257)*.25],[.09,.26,.09]);mk(G,SL,'#e8123c',[0,.12,.3],[.06,.06,.05]);}
  if(k===15){[-1,1].forEach(function(s){mk(G,SL,'#ff4d8d',[s*.19,0,.05],[.2,.14,.1],[0,0,s*.4]);});mk(G,SL,'#ffffff',[0,0,.13],[.08,.08,.08]);}if(k===16)[-1,1].forEach(function(s){mk(G,SL,hr,[s*.14,0,.05],[.18,.08,.08],[0,0,s*.35]);});
  if(k===17){mk(G,CONE,'#fff3d6',[0,.24,0],[.14,.6,.14]);mk(G,SL,'#ff8c1a',[0,.1,0],[.13,.05,.13]);}if(k===18){for(i=0;i<5;i++)mk(G,SL,'#ffffff',[Math.cos(i*1.257)*.14,Math.sin(i*1.257)*.14,.04],[.1,.1,.06]);mk(G,SL,'#ffc21a',[0,0,.1],[.09,.09,.07]);}
  if(k===19){mk(G,CYL,'#3b2f63',[0,.04,0],[.46,.08,.46]);mk(G,CYL,'#3b2f63',[0,.32,0],[.28,.56,.28]);mk(G,CYL,'#ff4d7d',[0,.14,0],[.29,.1,.29]);}if(k===20){for(i=0;i<5;i++)mk(G,CONE,'#ffd43b',[Math.sin(i*1.257)*.12,Math.cos(i*1.257)*.12,.04],[.08,.2,.06],[0,0,-i*1.257]);mk(G,SL,'#ffd43b',[0,0,.05],[.1,.1,.06]);}
  return G;}
 function hero(ghost){var g=new T3.Group(),wr=new T3.Group();wr.position.z=ghost?-.8:0;sc.add(wr);wr.add(g);var gm=ghost?new T3.MeshBasicMaterial({color:ghost,transparent:true,opacity:.3,depthWrite:true}):null,o={g:g,pose:null,look:null};
  function mk(par,geo,h,p,s,rot){var m=put(par,geo,gm||h,p,s,rot);if(gm){m.castShadow=m.receiveShadow=false;}return m;}
  o.dress=function(L){o.look=L;while(g.children.length)g.remove(g.children[0]);var sk=SKIN[L.skin],tp=TOP[L.top],hr=HC[L.hc],i;
   o.tor=new T3.Group();g.add(o.tor);var bs=[[.5,.66,.42],[.4,.74,.36],[.62,.6,.48]][L.body];mk(o.tor,S,tp,[0,0,0],bs);mk(o.tor,SL,'#ffffff',[0,.18,bs[2]*.93],[.07,.07,.05]);mk(o.tor,SL,'#ffffff',[0,-.1,bs[2]*.97],[.07,.07,.05]);
   o.hd=new T3.Group();g.add(o.hd);var H=[[.6,.57,.52],[.52,.66,.5],[.68,.52,.54]][L.body];mk(o.hd,S,sk,[0,0,0],H);
   if(L.bits){o.mo=new T3.Group();o.mb=null;o.B=L.bits.map(function(b){var hd=b.q!==1,Z=hd?H:bs,r=Math.min(1,Math.hypot(b.x/Z[0],b.y/Z[1])),G=bit(b.k,hr,mk,sk),out=Math.atan2(b.x/Z[0],b.y/Z[1]);G.position.set(b.x,b.y,Z[2]*Math.sqrt(Math.max(0,1-r*r))*.97+.02);if(BIT[b.k].o)G.rotation.z=-out;(hd?o.hd:o.tor).add(G);if(BIT[b.k].m&&!o.mb)o.mb=G;return G;});o.mb=o.mb||null;}
   else{o.mb=null;
   var ex=[.2,.24,.17][L.eyes],ew=[[.15,.18],[.2,.2],[.1,.13]][L.eyes];[-1,1].forEach(function(s){mk(o.hd,SL,'#ffffff',[s*ex,.05,H[2]*.86],[ew[0],ew[1],.09]);var p=mk(o.hd,SL,'#22203a',[s*ex+.02,.04,H[2]*.86+.08],[ew[0]*.5,ew[1]*.52,.05]);if(s<0)o.p1=p;else o.p2=p;if(L.eyes===1&&!gm)mk(o.hd,CAP,'#22203a',[s*ex,.27,H[2]*.82],[.03,.07,.03],[0,0,1.57+s*.3]);});
   o.mo=mk(o.hd,SL,'#b3264f',[0,-.24,H[2]*.88],[.15,.05,.05]);mk(o.hd,SL,sk,[0,-.08,H[2]*1.02],[.07,.07,.07]);[-1,1].forEach(function(s){mk(o.hd,SL,'#ff9e9e',[s*.36,-.14,H[2]*.72],[.1,.07,.05]);});
   var h=L.hair;if(h===0)for(i=0;i<9;i++){var a=-.45+i*.5;mk(o.hd,SL,hr,[Math.cos(a)*H[0]*.85,.18+Math.sin(a)*H[1]*.75,-.1],[.25,.25,.27]);}
   if(h===1){mk(o.hd,S,hr,[0,.13,-.12],[H[0]*1.06,H[1]*.98,H[2]*.96]);mk(o.hd,S,hr,[0,.38,.16],[H[0]*.8,.2,.34]);[-1,1].forEach(function(s){mk(o.hd,SL,hr,[s*(H[0]+.24),.3,-.05],[.27,.27,.27]);});}
   if(h===2)for(i=0;i<6;i++)mk(o.hd,CONE,hr,[-.42+i*.17,.56+(i%2)*.07,-.02],[.15,.5,.15],[0,0,.42-i*.17]);
   if(h===3){mk(o.hd,S,hr,[0,.12,-.14],[H[0]*1.08,H[1]*1.02,H[2]*.95]);mk(o.hd,S,hr,[.1,.4,.2],[H[0]*.78,.17,.32]);[-1,1].forEach(function(s){mk(o.hd,CAP,hr,[s*H[0]*.92,-.35,-.1],[.17,.5,.2]);});}
   if(h===4){mk(o.hd,S,hr,[0,.62,-.05],[.36,.34,.34]);mk(o.hd,S,hr,[0,.16,-.13],[H[0]*1.05,H[1]*.95,H[2]*.95]);}
   var e=L.extra;if(e===1){mk(o.hd,CYL,'#ffd43b',[0,H[1]+.08,.02],[.34,.2,.34]);for(i=0;i<5;i++)mk(o.hd,CONE,'#ffd43b',[Math.cos(i*1.257)*.28,H[1]+.3,Math.sin(i*1.257)*.28+.02],[.1,.26,.1]);}
   if(e===2){[-1,1].forEach(function(s){mk(o.hd,SL,'#ff4d8d',[.3+s*.19,H[1]*.86,.3],[.2,.14,.1],[0,0,s*.4]);});mk(o.hd,SL,'#ffffff',[.3,H[1]*.86,.38],[.08,.08,.08]);}
   if(e===3)[-1,1].forEach(function(s){mk(o.hd,TOR,'#22203a',[s*ex,.05,H[2]*.86+.1],[.2,.2,.12]);});
   if(e===4)[-1,1].forEach(function(s){mk(o.hd,CONE,sk,[s*.36,H[1]*.98,0],[.17,.42,.12],[0,0,-s*.25]);});
   if(e===5){mk(o.hd,CONE,'#7b61ff',[0,H[1]+.42,0],[.3,.9,.3]);mk(o.hd,SL,'#ffd43b',[0,H[1]+.9,0],[.11,.11,.11]);}
   }
   o.L=[];for(i=0;i<8;i++)o.L.push(mk(g,CAP,i<4?(i%2?sk:tp):'#4263c8',[0,0,0]));o.E=[];for(i=0;i<4;i++)o.E.push(mk(g,SL,i<2?sk:'#ffd43b',[0,0,0],i<2?[.17,.17,.17]:[.25,.15,.32]));if(o.pose)o.set(o.pose);dirty=1;};
  /* pose: x,y hip · a,b hands · c,d feet (all from the hip) · n head lean · m mouth 0..1 */
  o.set=function(p){o.pose=p;var x=p.x,y=p.y,n=p.n||0,k=p.k||1;o.tor.position.set(x+n*.18,y+.52,0);o.tor.scale.set(1,k,1);o.tor.rotation.z=-n*.35;o.hd.position.set(x+n*.55,y+1.55*k+(p.e||0),.02);o.hd.rotation.z=-n*.55;o.mo.scale.set(.15+(p.m||0)*.03,.05+(p.m||0)*.15,.05);if(o.mb)o.mb.scale.set(1+(p.m||0)*.12,1+(p.m||0)*.7,1);
   var sh=[V3(x-.4+n*.25,y+.86,0),V3(x+.4+n*.25,y+.86,0)],hp=[V3(x-.2,y+.08,0),V3(x+.2,y+.08,0)],q=[p.a,p.b,p.c,p.d];
   for(var i=0;i<4;i++){var A=i<2?sh[i]:hp[i-2],B=V3(x+q[i][0],y+q[i][1],i<2?.22:.08),l=i<2?.62:.5,J=bend(A,B,l,i===0?1:i===1?-1:i===2?-1:1);bone(o.L[i*2],A,J,i<2?.135:.15);bone(o.L[i*2+1],J,B,i<2?.115:.14);o.E[i].position.copy(B);if(i>1)o.E[i].position.z=.16;}dirty=1;};
  o.show=function(v){if(g.visible!==!!v)dirty=1;g.visible=!!v;};return o;}
 function stand(x){return{x:x||0,y:.95,a:[-.72,.28],b:[.72,.28],c:[-.28,-.8],d:[.28,-.8],n:0,m:0};}
 function cp(p){return JSON.parse(JSON.stringify(p));}

 /* ---------- the friends: Pip, Dot, Moss, Biscuit ---------- */
 var FR={Pip:'#ffe9a8',Dot:'#ff5c5c',Moss:'#5fd068',Biscuit:'#d39a62'};
 /* the cast of her film: an egg, a button, a cactus and a biscuit, all on little legs */
 function friend(k){var g=new T3.Group(),h=FR[k],i;sc.add(g);g.userData.k=k;function p(ge,c,a,s,q){return put(g,ge,c,a,s,q);}
  [-1,1].forEach(function(s){p(CAP,'#4b3f72',[s*.14,-.36,0],[.045,.1,.045]);p(SL,'#4b3f72',[s*.17,-.42,.06],[.1,.05,.14]);});
  function eyes(y,z,w){[-1,1].forEach(function(s){p(SL,'#fff',[s*.15,y,z],[w,w*1.1,.07]);p(SL,'#22203a',[s*.15+.01,y,z+.06],[w*.5,w*.55,.04]);});}
  if(k==='Pip'){p(S,h,[0,.06,0],[.36,.46,.34]);p(HEMI,'#ffffff',[.03,.3,0],[.37,.28,.35],[0,0,-.2]);for(i=0;i<5;i++)p(CONE,'#ffffff',[-.26+i*.13,.27,.27-Math.abs(i-2)*.05],[.07,.13,.05],[3.14,0,0]);eyes(.08,.3,.11);p(SL,'#b3264f',[0,-.12,.32],[.07,.04,.03]);}
  if(k==='Dot'){p(CYL,h,[0,.06,0],[.47,.2,.47],[1.57,0,0]);p(TOR,'#ff8787',[0,.06,.08],[.4,.4,.2]);[-1,1].forEach(function(s){p(SL,'#a61e3c',[s*.13,-.1,.1],[.05,.05,.03]);});eyes(.14,.12,.11);}
  if(k==='Moss'){p(CAP,h,[0,.1,0],[.27,.3,.25]);p(CAP,h,[-.4,.12,0],[.1,.14,.1]);p(CAP,h,[-.3,.0,0],[.09,.08,.09],[0,0,1.57]);p(CAP,h,[.4,.24,0],[.1,.14,.1]);p(CAP,h,[.3,.1,0],[.09,.08,.09],[0,0,1.57]);for(i=0;i<5;i++)p(SL,'#ff8fc0',[Math.cos(i*1.257)*.11,.6+Math.sin(i*1.257)*.09,.05],[.09,.09,.06]);p(SL,'#ffd43b',[0,.6,.1],[.06,.06,.05]);eyes(.22,.2,.1);}
  if(k==='Biscuit'){p(CYL,h,[0,.06,0],[.46,.24,.46],[1.57,0,0]);[[-.28,.26],[.29,.22],[-.3,-.1],[.27,-.14],[.02,-.24],[.04,.38]].forEach(function(q){p(SL,'#5b3420',[q[0],q[1]+.03,.12],[.07,.07,.05]);});eyes(.1,.14,.1);}
  g.visible=false;return g;}
 /* one loose piece of her star: hair, extra, eyes or body, cut from the real thing so it looks the same when she wears it */
 function piece(kind,i,L){L=Object.assign({},L);var o=hero(),n,g=new T3.Group();L.hair=-1;L.extra=0;if(kind==='eyes'||kind==='body')L[kind]=i;o.dress(L);n=o.hd.children.length;if(kind==='hair'||kind==='extra'){L[kind]=i;o.dress(L);}
  var c=o.hd.children.slice(),keep=kind==='body'?[o.tor]:kind==='eyes'?c.slice(1,i===1?7:5):c.slice(n);if(kind==='hair'){keep.push(c[0]);c[0].material=M('#efe6ff');}keep.forEach(function(m){g.add(m);});sc.remove(o.g.parent);
  if(kind==='extra'){var y=i===3?0:i===5?-.9:-.62;keep.forEach(function(m){m.position.y+=y;});}var w=new T3.Group();w.add(g);g.scale.setScalar(kind==='body'?.85:kind==='eyes'?1.5:kind==='extra'?1.25:.85);sc.add(w);dirty=1;return w;}
 /* a stretchy stick from a to b: his tongue */
 function stick(h,w){var m=put(sc,CAP,h,[0,0,0]);return{m:m,set:function(a,b,z){m.visible=!!a;if(a)bone(m,V3(a[0],a[1],z||1.5),V3(b[0],b[1],z||1.5),w);dirty=1;},rm:function(){sc.remove(m);dirty=1;}};}

 /* ---------- Gulp ---------- */
 function gulp(){var g=new T3.Group(),b=new T3.Group(),o={g:g,s:{x:5,o:.3,l:0,n:0,k:1,q:1,ang:0,h:0}};sc.add(g);g.add(b);var P='#9271ff',mat=own(P);mat.bumpMap=null;
  function p(ge,h,a,s,q){return put(b,ge,h,a,s,q);}o.body=p(S,mat,[0,1.9,0],[2.45,2.15,1.8]);[-1,1].forEach(function(s){p(S,mat,[s*1.1,.3,.6],[.8,.42,.8]);});
  o.mouth=p(S,'#5a1f4d',[-.45,1.7,1.5],[1.2,.6,.4]);o.ton=p(S,'#ff8fa3',[-.45,1.35,1.68],[.62,.25,.26]);o.teeth=[-1.1,-.65,-.2,.25].map(function(t){return p(SL,'#fffaf0',[t,2.2,1.72],[.19,.2,.12]);});
  o.eyes=[[-1.05,3.65],[.15,3.95]].map(function(q){p(S,mat,[q[0],q[1]-.1,.7],[.56,.52,.5]);var w=p(S,'#fffdf6',[q[0],q[1],.95],[.5,.5,.42]),u=p(SL,'#22203a',[q[0]-.14,q[1]-.02,1.33],[.2,.24,.12]);var l=p(HEMI,mat,[q[0],q[1],.95],[.54,.54,.47]);u.userData.b=u.position.clone();return{w:w,u:u,l:l};});
  o.brow=[-1,1].map(function(s){return p(CAP,'#5b3fd1',[s<0?-1.05:.15,s<0?4.1:4.4,1.2],[.12,.3,.12],[0,0,1.57]);});
  o.arm=[-1,1].map(function(s){var m=p(CAP,mat,[s*2.35,1.4,.7],[.26,.8,.26],[0,0,s*.7]);return m;});
  o.lumps=['Pip','Dot','Moss','Biscuit'].map(function(k,i){var q=[[.95,1.5],[1.45,2.45],[.4,.75],[-.95,.72]][i],z=1.8*Math.sqrt(Math.max(.05,1-Math.pow(q[0]/2.45,2)-Math.pow((q[1]-1.9)/2.15,2))),m=own(FR[k]),h=new T3.Group();b.add(h);h.position.set(q[0],q[1],z-.05);var s=i?.3:.42;put(h,S,m,[0,0,0],[s,s,.2]);[-1,1].forEach(function(e){put(h,SL,'#fff',[e*s*.38,s*.2,.17],[s*.27,s*.3,.06]);put(h,SL,'#22203a',[e*s*.38,s*.2,.22],[s*.13,s*.16,.04]);});return{k:k,g:h,m:m,c:new T3.Color(FR[k])};});
  var pur=new T3.Color(P);
  o.set=function(v){Object.assign(o.s,v||{});var s=o.s;g.position.set(s.x,s.h||0,s.z||0);g.scale.setScalar(s.q);b.scale.set(1+(1-s.k)*.45,s.k,1);b.rotation.z=s.n;var op=s.o;o.mouth.scale.set(1.05+op*.3,.14+op*.75,.4);o.mouth.position.y=1.75-op*.1;o.ton.scale.set(.6,.08+op*.24,.26);o.ton.position.y=1.72-op*.62;o.ton.visible=op>.12;o.teeth.forEach(function(t){t.position.y=1.8+op*.55;t.visible=op>.1;});
   o.eyes.forEach(function(e){e.l.rotation.x=-.9+s.l*2.35;e.u.position.set(e.u.userData.b.x+(s.ex||0)*.14,e.u.userData.b.y+(s.ey||0)*.16,e.u.userData.b.z);e.u.visible=s.l<.75;});o.brow.forEach(function(m,i){m.rotation.z=1.57+(i?1:-1)*s.ang*.5;m.position.y=(i?4.3:4)-s.ang*.1+(s.up||0)*.25;});o.arm.forEach(function(m,i){m.rotation.z=(i?1:-1)*(.7+(s.arm||0)*1.7);m.position.y=1.4+(s.arm||0)*1.2;});dirty=1;};
  o.has=function(list){o.lumps.forEach(function(l){l.g.visible=list.indexOf(l.k)>=0;});dirty=1;};
  o.fade=function(k,f){o.lumps.forEach(function(l){if(l.k===k)l.m.color.copy(l.c).lerp(pur,f*.92);});dirty=1;};o.set();return o;}
 /* a simple mover: a ball, a pie, a pumpkin, a cup … */
 function prop(k,h){var g=new T3.Group();sc.add(g);function p(ge,c,a,s,q){return put(g,ge,c,a,s,q);}
  if(k==='biscuit'){p(CYL,'#e8b06a',[0,-.2,0],[1.15,.36,1.15]);for(var i=0;i<6;i++)p(SL,'#7a4a2b',[Math.cos(i)*.75,-.03,Math.sin(i)*.75],[.13,.07,.13]);}
  if(k==='soup'){big(p(BOX,h,[0,-2,-1],[60,4,8]),h);for(var i=0;i<9;i++)p(S,['#ffd166','#7ccf6a','#ff7b54'][i%3],[-9+i*2.3,-.05,(i%2)*1.6-1.6],[.4,.16,.4]);}
  if(k==='bell'){p(S,'#ff5c8a',[0,-.55,0],[.36,.55,.36]);p(CAP,'#ff7aa0',[0,.55,0],[.16,.8,.16]);}
  if(k==='balloon'){p(S,h,[0,.1,0],[.44,.54,.44]);p(SL,h,[0,-.47,0],[.1,.08,.1]);p(SL,'#ffffff',[-.17,.3,.36],[.09,.13,.05]);p(CAP,'#fffaf0',[0,-.62,0],[.018,.16,.018]);}
  if(k==='blob'){p(S,h||'#ff5c5c',[0,0,0],[.34,.34,.34]);p(SL,h||'#ff5c5c',[.2,.14,0],[.2,.18,.2]);}
  if(k==='pumpkin'){for(var i=0;i<6;i++)p(S,i%2?'#ff922b':'#ffa94d',[Math.cos(i*1.047)*.34,0,Math.sin(i*1.047)*.34],[.42,.55,.42]);p(CAP,'#3f9d63',[.03,.62,0],[.09,.18,.09]);}
  if(k==='pie'){p(CYL,'#ffe0a3',[0,-.15,0],[.72,.34,.72]);p(S,'#fff',[0,.08,0],[.66,.3,.66]);p(SL,'#ff4d6d',[0,.42,0],[.16,.16,.16]);}
  if(k==='piano'){p(BOX,'#3d3a5c',[0,.1,0],[1.3,.9,.7]);p(BOX,'#fff',[0,-.08,.42],[1.15,.12,.3]);for(i=0;i<5;i++)p(BOX,'#22203a',[-.42+i*.21,0,.42],[.07,.1,.2]);}
  if(k==='cup'){p(CYL,h||'#7cc8f2',[0,.5,0],[.5,1,.5]);p(TOR,h||'#7cc8f2',[.55,.5,0],[.27,.27,.27]);}
  if(k==='gold'){p(S,'#ffd43b',[0,0,0],[.36,.36,.36]);p(SL,'#fff3b0',[-.1,.12,.28],[.1,.08,.06]);}
  if(k==='plank'){p(BOX,'#7fd6a4',[0,0,0],[8.4,.24,1.3]);[-1,1].forEach(function(s){p(CYL,'#ff9ec2',[s*3.6,.14,0],[.62,.1,.62]);});}
  if(k==='box'){p(BOX,h||'#ffc21a',[0,.1,0],[1.5,1.1,1.2]);p(BOX,'#ffe08a',[-.75,.75,0],[.5,.1,1.2],[0,0,.7]);p(BOX,'#ffe08a',[.75,.75,0],[.5,.1,1.2],[0,0,-.7]);}
 else if(k==='wedge')p(CONE,'#ffb347',[0,.5,0],[.75,1.1,.75]);
  if(k==='lamp'){p(CYL,'#7b61ff',[0,3,0],[.04,5,.04]);p(CONE,'#ff8fc0',[0,.55,0],[1,.8,1]);p(S,'#fff3b0',[0,.1,0],[.34,.34,.34]);}
  if(k==='sink'){p(BOX,'#7cc8f2',[0,.55,0],[2.3,1.1,1.3]);p(BOX,'#e7f7ff',[0,1.12,0],[2,.06,1]);p(CAP,'#c9d2e8',[.8,1.5,-.3],[.08,.35,.08]);}
  if(k==='shelf'){p(BOX,'#c98a5b',[0,0,0],[2.8,.18,1.2]);p(CYL,'#ffe0a3',[-.6,.35,0],[.5,.5,.5]);p(S,'#ff8fc0',[-.6,.62,0],[.5,.2,.5]);p(CYL,'#7cc8f2',[.7,.32,0],[.3,.45,.3]);}
  if(k==='soap'){p(S,'#bfefff',[0,0,0],[.5,.5,.5]);p(SL,'#ffffff',[-.18,.22,.42],[.13,.09,.05]);p(SL,'#ffd9f2',[.2,-.2,.42],[.09,.06,.05]);}
  if(k==='duck'){p(S,'#ffd43b',[0,-.1,0],[.52,.38,.4]);p(S,'#ffd43b',[-.34,.36,0],[.29,.28,.27]);p(SL,'#ff8a3d',[-.66,.31,0],[.2,.08,.14]);p(SL,'#ffd43b',[.5,.12,0],[.18,.22,.12],[0,0,-.6]);p(SL,'#ffb81c',[.08,-.05,.36],[.26,.17,.1]);p(SL,'#22203a',[-.44,.44,.22],[.06,.07,.05]);p(SL,'#22203a',[-.44,.44,-.22],[.06,.07,.05]);}
  if(k==='ingot'){p(BOX,'#ffc21a',[0,-.05,0],[1.25,.42,.6]);p(BOX,'#ffe27a',[0,.2,0],[1.0,.14,.42]);p(BOX,'#e09a00',[0,-.03,.31],[.7,.16,.03]);}
  if(k==='squeak'){for(i=0;i<4;i++)p(BOX,i%2?'#ffb38a':'#ff9b73',[-.9+i*.6,.02,.3],[.54,.08,2.6]);}
  if(k==='bub')p(S,h||'#ffc0d0',[0,0,0],[.5,.7,.2]);
  if(k==='coin'){p(CYL,'#ffd43b',[0,0,0],[.26,.12,.26],[1.57,0,0]);p(CYL,'#fff3b0',[0,0,.05],[.15,.08,.15],[1.57,0,0]);}
  if(k==='pencil'){p(CYL,h||'#ffd166',[0,.28,0],[.28,2.4,.28],[1.57,0,0]);p(CYL,'#ff8a80',[0,.28,1.3],[.29,.25,.29],[1.57,0,0]);}
  if(k==='ruler'){p(BOX,'#7fd6a4',[0,2.15,0],[1.2,.24,2.6]);[-1,1].forEach(function(s){p(CYL,'#ff9ec2',[0,1,s*1.5],[.3,2.1,.3]);});}
  if(k==='tin'){p(CYL,h||'#ff9e80',[0,.7,0],[.62,1.4,.62]);p(CYL,'#fff8e0',[0,.7,0],[.64,.6,.64]);}
  g.visible=false;dirty=1;return g;}
 function proj(x,y,z){var v=V3(x,y,z||0).project(cam);return[(v.x+1)/2*CW,(1-v.y)/2*(CH+2*EX)-EX];}
 var ray=new T3.Raycaster();function un(px,py){ray.setFromCamera({x:px/CW*2-1,y:1-(py+EX)/(CH+2*EX)*2},cam);var o=ray.ray.origin,d=ray.ray.direction,t=-o.z/d.z;return[o.x+d.x*t,o.y+d.y*t];}
 function draw(){if(!dirty)return;dirty=0;r.render(sc,cam);}
 return{BIT:BIT,bit:function(k,hr){var g=bit(k,hr);sc.add(g);dirty=1;return g;},sets:sets,init:init,tall:tall,ex:function(){return EX;},tune:tune,set:set,look:look,hero:hero,friend:friend,piece:piece,stick:stick,gulp:gulp,prop:prop,stand:stand,cp:cp,proj:proj,un:un,draw:draw,touch:function(){dirty=1;},el:function(){return r.domElement;},rm:function(g){sc.remove(g);dirty=1;},scene:function(){return sc;},FR:FR,SKIN:SKIN,TOP:TOP,HC:HC,put:put,geo:{S:S,SL:SL,BOX:BOX,CYL:CYL,CAP:CAP},cam:function(){return cam;}};
})();
