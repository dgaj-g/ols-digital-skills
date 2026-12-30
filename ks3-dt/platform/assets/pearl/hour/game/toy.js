/* toy.js: the painted wooden toy street. Everything is built here in code: blocks, peg people, two cinemas with real screens. */
var Toy=(function(){
var T=THREE,R,scene,cam,sun,W=1366,H=379,look=new T.Vector3(),want=null,shad=1,ms=0;
function cv(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;}
/* wood grain: pale streaks laid over the paint */
var grain;function mkGrain(){grain=cv(256,256,function(x,w,h){x.fillStyle='#fff';x.fillRect(0,0,w,h);for(var i=0;i<90;i++){x.strokeStyle='rgba(90,50,20,'+(.03+Math.random()*.07)+')';x.lineWidth=.6+Math.random()*2.4;var y=Math.random()*h,a=Math.random()*5;x.beginPath();for(var k=0;k<=w;k+=16)x.lineTo(k,y+Math.sin(k/50+i)*a);x.stroke();}});grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.grain=1;}
var MC={};function mat(c,rough){var k=c+'/'+rough;return MC[k]||(MC[k]=new T.MeshStandardMaterial({color:c,map:grain,roughness:rough||.62,metalness:0}));}
/* a block with soft edges */
var BG={};function box(w,h,d,c,r){var k=[w,h,d,r].join();if(!BG[k]){r=Math.min(r==null?.08:r,w/2.01,h/2.01,d/2.01);var s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.absarc(a,-b,r,-Math.PI/2,0);s.lineTo(w/2,b);s.absarc(a,b,r,0,Math.PI/2);s.lineTo(-a,h/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.lineTo(-w/2,-b);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);var g=new T.ExtrudeGeometry(s,{depth:d-r*2,bevelEnabled:true,bevelThickness:r,bevelSize:r*.6,bevelOffset:-r*.6,bevelSegments:2,curveSegments:3});g.translate(0,0,-(d-r*2)/2);BG[k]=g;}
 var m=new T.Mesh(BG[k],mat(c));m.castShadow=m.receiveShadow=true;return m;}
function at(m,x,y,z,ry){m.position.set(x,y,z);if(ry)m.rotation.y=ry;return m;}
function cyl(a,b,h,c,n){var m=new T.Mesh(new T.CylinderGeometry(a,b,h,n||20),mat(c));m.castShadow=m.receiveShadow=true;return m;}
function ball(r,c){var m=new T.Mesh(new T.SphereGeometry(r,20,14),mat(c));m.castShadow=true;return m;}
/* ---------- the screens ---------- */
var VS='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var FS='varying vec2 v;uniform sampler2D a,o;uniform float still,on,dark,cold,warm,grey,vig,red,zoom,shake,t;void main(){vec2 u=(v-.5)/zoom+.5;u.x+=sin(t*37.)*shake;u.y+=cos(t*29.)*shake;if(still>.5)u.x=(floor(mod(t*2.,6.))+u.x)/6.;vec3 c=texture2D(a,u).rgb;float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g),grey);c=mix(c,vec3(g*.55,g*.95,g*1.15)*1.05,cold);c=mix(c,c*vec3(1.18,1.02,.82)+vec3(.05,.02,0.),warm);c=mix(c,vec3(g*1.5,g*.35,g*.35),red);c*=1.-dark*.45;vec2 q=v-.5;c*=1.-vig*smoothstep(.1,.62,dot(q,q)*1.9);c=mix(vec3(.05,.09,.15),c,on);vec4 w=texture2D(o,v);c=mix(c,w.rgb/max(w.a,.001),w.a);gl_FragColor=vec4(c,1.);}';
function screen(w,h){var oc=document.createElement('canvas');oc.width=640;oc.height=360;var ot=new T.CanvasTexture(oc);ot.minFilter=T.LinearFilter;ot.generateMipmaps=false;var one=new T.DataTexture(new Uint8Array([20,30,45,255]),1,1);one.needsUpdate=true;
 var u={a:{value:one},o:{value:ot},still:{value:0},on:{value:0},dark:{value:0},cold:{value:0},warm:{value:0},grey:{value:0},vig:{value:0},red:{value:0},zoom:{value:1},shake:{value:0},t:{value:0}},m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS}));
 var s={m:m,u:u,w:w,h:h,k:null,t:0,x:oc.getContext('2d'),rate:1,held:0,
  cut:function(k,from,rate){var old=s.k&&Clips.get(s.k);s.k=k;s.t=0;s.from=from||0;s.rate=rate||1;if(!k){u.on.value=0;if(old){old.v.pause();}return;}var o=Clips.get(k);if(old&&old!==o){old.v.pause();try{old.v.currentTime=0;}catch(e){}}
   if(o.v.currentTime!==s.from)try{o.v.currentTime=s.from;}catch(e){}o.v.playbackRate=s.rate;s.held=0;var p=o.v.play();if(p&&p.catch)p.catch(function(){});u.on.value=1;s.set();},
  set:function(){var o=Clips.get(s.k),st=o.bad||!o.ok;u.a.value=st?o.still:o.tex;u.still.value=st?1:0;},
  tick:function(d,live){u.t.value+=d;if(!s.k)return;var o=Clips.get(s.k);if(u.still.value&&o.ok)s.set();if(!live||s.stop){if(!o.v.paused)o.v.pause();return;}s.t+=d;if(o.v.paused&&!o.v.ended&&!s.stop){var p=o.v.play();if(p&&p.catch)p.catch(function(){});}if(o.v.ended&&s.loop){o.v.currentTime=s.from;var q=o.v.play();if(q&&q.catch)q.catch(function(){});s.t=0;}},
  pos:function(){return s.k?Clips.get(s.k).v.currentTime:0;},
  words:function(f){s.x.clearRect(0,0,640,360);if(f)f(s.x);ot.needsUpdate=true;},grade:function(g){['dark','cold','warm','grey','vig','red','shake'].forEach(function(k){u[k].value=g&&g[k]||0;});u.zoom.value=g&&g.zoom||1;}};
 return s;}
/* ---------- peg people ---------- */
var SKIN=['#f6cfa8','#e9b184','#c98a5b','#8d5a3a','#f3c39a'],HAIR=['#3b2417','#7a4522','#d99a3b','#1f1a1c','#b5432a','#8d8d95'],COAT=['#e8483f','#2f8fd6','#f5b120','#38a169','#8a5cd0','#f0769f','#19a7a3','#f58634'];
var MOOD={};function faceTex(m){if(MOOD[m])return MOOD[m];return MOOD[m]=cv(128,128,function(x){x.lineCap='round';x.fillStyle=x.strokeStyle='#2a1a14';x.lineWidth=5;function eye(f){f(44);f(84);}
 function dot(h){eye(function(e){x.beginPath();x.ellipse(e,54,6,h||8,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(e+2,51,2.4,0,7);x.fill();x.fillStyle='#2a1a14';});}
 function mouth(f){x.beginPath();f();x.stroke();}x.fillStyle='rgba(235,90,80,.38)';x.beginPath();x.arc(30,74,10,0,7);x.arc(98,74,10,0,7);x.fill();x.fillStyle='#2a1a14';
 if(m==='plain'){dot();mouth(function(){x.moveTo(56,84);x.lineTo(72,84);});}
 if(m==='happy'){dot(9);mouth(function(){x.arc(64,74,15,.35,2.8);});}
 if(m==='laugh'){eye(function(e){x.beginPath();x.arc(e,58,9,3.5,5.9);x.stroke();});x.beginPath();x.arc(64,74,18,0,3.15);x.closePath();x.fillStyle='#7c1f24';x.fill();x.fillStyle='#ff8a8a';x.beginPath();x.arc(64,86,7,0,7);x.fill();}
 if(m==='wow'){dot(12);x.beginPath();x.ellipse(64,88,8,11,0,0,7);x.fillStyle='#7c1f24';x.fill();}
 if(m==='love'){eye(function(e){x.fillStyle='#e8123c';x.beginPath();x.moveTo(e,66);x.bezierCurveTo(e-20,50,e-10,38,e,49);x.bezierCurveTo(e+10,38,e+20,50,e,66);x.fill();});mouth(function(){x.arc(64,74,15,.35,2.8);});}
 if(m==='scared'){eye(function(e){x.fillStyle='#fff';x.beginPath();x.arc(e,52,13,0,7);x.fill();x.lineWidth=3;x.stroke();x.fillStyle='#2a1a14';x.beginPath();x.arc(e,53,4,0,7);x.fill();});x.lineWidth=5;x.beginPath();x.ellipse(64,90,13,14,0,0,7);x.fillStyle='#7c1f24';x.fill();}
 if(m==='sad'){dot(7);mouth(function(){x.arc(64,98,13,3.6,5.8);});x.fillStyle='#4db4ff';x.beginPath();x.ellipse(44,72,4,7,0,0,7);x.fill();}
 if(m==='bored'){eye(function(e){x.beginPath();x.moveTo(e-10,54);x.lineTo(e+10,54);x.stroke();x.beginPath();x.arc(e,57,5,0,3.15);x.fill();});mouth(function(){x.moveTo(52,88);x.lineTo(76,85);});}
 if(m==='cross'){dot(7);mouth(function(){x.moveTo(34,40);x.lineTo(54,46);});mouth(function(){x.moveTo(94,40);x.lineTo(74,46);});mouth(function(){x.arc(64,98,13,3.7,5.7);});}
});}
var FM={};function faceMat(m){return FM[m]||(FM[m]=new T.MeshBasicMaterial({map:faceTex(m),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));}
var pegG,headG,faceG,capG;function peg(){pegG=new T.LatheGeometry([[0,0],[.34,0],[.37,.05],[.36,.3],[.3,.72],[.24,.96],[.2,1.02],[0,1.02]].map(function(p){return new T.Vector2(p[0],p[1]);}),24);headG=new T.SphereGeometry(.34,24,18);faceG=new T.SphereGeometry(.346,20,14,Math.PI*.5-.85,1.7,.62,1.6);capG=new T.SphereGeometry(.372,22,14,0,7,0,1.45);}
function person(o){o=o||{};var r=function(a){return a[Math.floor(Math.random()*a.length)];},g=new T.Group(),b=new T.Group(),coat=o.coat||r(COAT),hair=o.hair||r(HAIR),kind=o.kind==null?Math.floor(Math.random()*6):o.kind,skin=o.skin||r(SKIN);g.add(b);
 function add(m,x,y,z){m.position.set(x,y,z);m.castShadow=true;b.add(m);return m;}
 add(new T.Mesh(pegG,mat(coat)),0,0,0);var band=cyl(.335,.345,.09,o.trim||'#fff',24);add(band,0,.34,0);var head=new T.Group();head.position.y=1.24;b.add(head);function hadd(m,x,y,z){m.position.set(x,y,z);m.castShadow=true;head.add(m);return m;}
 hadd(new T.Mesh(headG,mat(skin)),0,0,0);var fc=new T.Mesh(faceG,faceMat('plain'));fc.rotation.y=0;head.add(fc);var cap=hadd(new T.Mesh(capG,mat(hair)),0,.02,-.03);cap.rotation.x=-.5;
 if(kind===0){hadd(ball(.15,hair),0,.4,-.14);}else if(kind===1){[-1,1].forEach(function(s){hadd(ball(.13,hair),s*.36,.12,-.08);});}else if(kind===2){var p=hadd(ball(.14,hair),0,.12,-.42);p.scale.y=1.9;}else if(kind===3){[-1,1].forEach(function(s){var p=hadd(ball(.13,hair),s*.31,-.14,-.06);p.scale.y=2;});}
 else if(kind===4){var h=cyl(.24,.27,.24,o.trim||'#17324d',22);hadd(h,0,.4,-.05);hadd(cyl(.42,.42,.04,o.trim||'#17324d',24),0,.29,-.05);}else if(kind===5){var bl=hadd(ball(.36,o.trim||'#ffd23f'),0,.16,-.06);bl.scale.set(1.02,.62,1.02);hadd(ball(.08,'#fff'),0,.4,-.06);}
 var arms=[-1,1].map(function(s){var a=new T.Group();a.position.set(s*.27,.8,0);var l=cyl(.065,.065,.42,coat,10);l.position.y=-.2;a.add(l);var h=ball(.085,skin);h.position.y=-.43;a.add(h);a.rotation.z=s*.35;b.add(a);return a;});
 scene.add(g);var P={g:g,b:b,head:head,arms:arms,mood:'plain',hop:Math.random()*6,up:0,upW:0,x:0,z:0,ry:0,jump:0,s:o.s||1,
  face:function(m){if(P.mood!==m){P.mood=m;fc.material=faceMat(m);}},
  tick:function(d,go){P.hop+=d*(go?11:2.2);var h=go?Math.abs(Math.sin(P.hop))*.17:0;if(P.jump>0){P.jump-=d;h+=Math.max(0,Math.sin(Math.max(0,P.jump)/.42*Math.PI))*.45;}g.position.set(P.x,h,P.z);var dr=P.ry-g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));g.rotation.y+=dr*Math.min(1,d*9);b.rotation.z=go?Math.sin(P.hop)*.07:Math.sin(P.hop)*.015;b.scale.y=1-(go?0:Math.sin(P.hop*1.3)*.008);P.up+=(P.upW-P.up)*Math.min(1,d*10);arms.forEach(function(a,i){var s=i?1:-1;a.rotation.z=s*(.35+P.up*2.35+(P.up>.4?Math.sin(P.hop*4+i)*.18:0));});head.rotation.x=P.mood==='bored'?.3:P.mood==='wow'?-.12:0;},
  del:function(){scene.remove(g);}};g.scale.setScalar(P.s);return P;}
/* ---------- the street ---------- */
var pearl,mega,lamps=[],bunt=[],sea,sky,signM,gulls=[];
function sign(txt,w,h,bg,fg,font){var t=cv(512,Math.round(512*h/w),function(x,a,b){x.fillStyle=bg;x.fillRect(0,0,a,b);x.fillStyle=fg;x.font=font;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,a/2,b/2+4,a-20);});var m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.6}));m.receiveShadow=true;return m;}
function win(g,x,y,z,w,h,c){var f=box(w+.16,h+.16,.1,'#fff',.04);at(f,x,y,z);g.add(f);var p=box(w,h,.1,c||'#8fd3f4',.02);at(p,x,y,z+.04);g.add(p);var b=box(.05,h,.1,'#fff',.02);at(b,x,y,z+.08);g.add(b);}
function house(x,z,ry,c,roof,w,h,shop){var g=new T.Group();var b=box(w,h,2.4,c);at(b,0,h/2,0);g.add(b);
 var s=new T.Shape();s.moveTo(-w/2-.15,0);s.lineTo(w/2+.15,0);s.lineTo(0,w*.42);s.closePath();var r=new T.Mesh(new T.ExtrudeGeometry(s,{depth:2.5,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1}),mat(roof));r.position.set(0,h,-1.25);r.castShadow=r.receiveShadow=true;g.add(r);
 win(g,-w*.24,h*.72,1.2,w*.24,.6);win(g,w*.24,h*.72,1.2,w*.24,.6);var d=box(.62,1.25,.12,roof,.05);at(d,-w*.27,.62,1.22);g.add(d);win(g,w*.17,.85,1.2,w*.42,.7,'#fff3c9');
 if(shop){for(var i=0;i<6;i++){var a=box(w/6+.01,.07,.7,i%2?'#fff':shop,.02);at(a,-w/2+w/12+i*w/6,1.55,1.5);a.rotation.x=.45;g.add(a);}}
 g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);return g;}
function cinema(x,z,ry,o){var g=new T.Group(),w=6.6;g.add(at(box(w,5.2,2,o.c),0,2.6,-1.05));g.add(at(box(w+.3,.3,2.3,o.trim),0,5.3,-1.05));
 g.add(at(box(6.1,3.6,.2,o.trim,.12),0,3.35,.02));var s=screen(5.72,3.22);at(s.m,0,3.35,.2);g.add(s.m);
 if(o.top){var a=cyl(1.15,1.15,.35,o.trim,32);a.rotation.x=Math.PI/2;at(a,0,5.5,-.1);g.add(a);var pr=new T.Mesh(new T.SphereGeometry(.52,28,20),new T.MeshStandardMaterial({color:'#fff8ee',roughness:.18,metalness:.1}));at(pr,0,5.75,.18);g.add(pr);}
 var m=sign(o.name,3.5,.62,o.sb,o.sf,o.font);at(m,o.sx||0,1.16,.24);g.add(m);g.add(at(box(3.7,.8,.2,o.trim,.08),o.sx||0,1.16,.1));
 var dx=o.dx,dr=box(1.35,1.5,.1,'#17324d',.05);at(dr,dx,.75,.06);g.add(dr);[-1,1].forEach(function(k){var l=box(.62,1.4,.08,o.door,.05);l.position.set(dx+k*.33,.72,.13);g.add(l);});
 var bulbs=[];for(var i=0;i<22;i++){var q=new T.Mesh(new T.SphereGeometry(.075,8,8),new T.MeshBasicMaterial({color:'#fff2b8'}));var f=i/21;at(q,-3+f*6,5.18,.2);g.add(q);bulbs.push(q);}
 g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);g.updateMatrixWorld(true);var dw=new T.Vector3(dx,0,.4).applyMatrix4(g.matrixWorld);s.g=g;s.door={x:dw.x,z:dw.z};s.bulbs=bulbs;s.ry=ry;s.sign=m;return s;}
var hemi,day=null;/* lights out: only the screens and one lamp still shine */
 function night(on){if(!day)day=scene.background;scene.background=on?new T.Color('#16204f'):day;hemi.intensity=on?.2:.72;hemi.color.set(on?'#8ea2ff':'#e8f6ff');sun.intensity=on?.12:1.05;}
 function build(){
 scene=new T.Scene();scene.background=cv(8,256,function(x,w,h){var q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#6cc6f5');q.addColorStop(.62,'#d8f3ff');q.addColorStop(1,'#fff3d6');x.fillStyle=q;x.fillRect(0,0,w,h);});
 cam=new T.PerspectiveCamera(20,W/H,.1,120);hemi=new T.HemisphereLight('#e8f6ff','#f2cf9a',.72);scene.add(hemi);sun=new T.DirectionalLight('#fff1d0',1.05);sun.position.set(5,14,12);sun.castShadow=true;var c=sun.shadow.camera;c.left=-13;c.right=13;c.top=10;c.bottom=-8;c.far=40;sun.shadow.mapSize.set(2048,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun);
 var road=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({map:cv(512,512,function(x,w,h){x.fillStyle='#e9cf9f';x.fillRect(0,0,w,h);for(var r=0;r<16;r++)for(var k=0;k<9;k++){x.fillStyle=['#ecd3a6','#e4c791','#f1dbb3','#dfc08a'][(r*5+k*3)%4];x.beginPath();x.roundRect(k*64-(r%2)*32+2,r*32+2,60,28,7);x.fill();}}),roughness:.85}));road.material.map.wrapS=road.material.map.wrapT=T.RepeatWrapping;road.material.map.repeat.set(10,10);road.rotation.x=-Math.PI/2;road.receiveShadow=true;scene.add(road);
 sea=new T.Mesh(new T.PlaneGeometry(80,14),new T.MeshStandardMaterial({color:'#37b0d8',roughness:.35}));sea.position.set(0,.1,-25);sea.rotation.x=-1.2;scene.add(sea);
 pearl=cinema(-6.05,-1,.36,{c:'#fff4e2',trim:'#19a7a3',door:'#ff7a3d',name:'The Pearl',sb:'#ff7a3d',sf:'#fff',font:'64px Chewy',top:1,dx:2.55,sx:-.75});
 mega=cinema(6.25,-1.2,-.36,{c:'#8a5cd0',trim:'#3d2a78',door:'#ffd23f',name:'MEGAMAX',sb:'#ffd23f',sf:'#3d2a78',font:'900 70px Nunito',dx:-2.55,sx:.75});
 house(-2.05,-6.6,.1,'#f7a8b8','#c8453b',2.4,2.6,'#e8483f');house(2.3,-6.8,-.1,'#9ed9a8','#2f8fd6',2.4,3,'#2f8fd6');house(-3.1,-10.5,.1,'#ffd77a','#8a5cd0',2.6,3.2);house(3.4,-10.8,-.1,'#a7d3f5','#e8483f',2.6,2.7);
 [[-1.05,-9,'#fff'],[1.2,-9.4,'#fff']].forEach(function(p){});
 [-3.35,3.45].forEach(function(x){var g=new T.Group();g.add(at(cyl(.07,.1,2.9,'#17324d',12),0,1.45,0));g.add(at(ball(.24,'#ffe9a3'),0,3,0));g.position.set(x,0,-2.7);scene.add(g);});
 /* bunting across the street */
 var cs=['#e8483f','#ffd23f','#2f8fd6','#38a169','#f0769f'];for(var i=0;i<17;i++){var f=i/16,s=new T.Shape();s.moveTo(-.17,0);s.lineTo(.17,0);s.lineTo(0,-.36);var m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:cs[i%5],side:T.DoubleSide,roughness:.8}));m.position.set(-3.4+f*6.9,4.9-Math.sin(f*Math.PI)*.75,-2.6);scene.add(m);bunt.push(m);}
 /* boat on the sea and gulls */
 var bt=new T.Group();bt.add(at(box(1.6,.4,.5,'#e8483f',.12),0,0,0));bt.add(at(cyl(.04,.04,1.5,'#7a4522',8),0,.8,0));var sl=new T.Shape();sl.moveTo(0,0);sl.lineTo(.8,0);sl.lineTo(0,1.2);var sm=new T.Mesh(new T.ShapeGeometry(sl),new T.MeshStandardMaterial({color:'#fff',side:T.DoubleSide}));sm.position.set(.08,.3,0);bt.add(sm);bt.position.set(.2,1.55,-19);scene.add(bt);bunt.boat=bt;
 view(0);
}
/* camera places: 0 the street, 1 close on the Pearl screen, 2 the crowd by the Pearl, 3 both screens closer */
function sp(s,back,up,side){var v=new T.Vector3(side||0,3.35+(up||0),back),l=new T.Vector3(side||0,3.35+(up||0),0);s.g.localToWorld(v);s.g.localToWorld(l);return[v.x,v.y,v.z,l.x,l.y,l.z];}
var VW={0:function(){return[0,3.1,17.5,0,2.0,0,11.2];},pearl:function(){return sp(pearl,9.5).concat([3.3]);},near:function(){return[-2.6,2.9,13,-3.4,2.45,0,6.1];},mega:function(){return sp(mega,9.5).concat([3.6]);},full:function(){return sp(pearl,9).concat([2.95]);}};
var cur=null,goal=null;function view(n,snap){goal=typeof n==='object'?n:(VW[n]||VW[0])();if(!cur||snap)cur=goal.slice();}
/* the last number is half the width of the picture at the thing looked at, so every window shape shows the same things across */
function aim(d){var k=Math.min(1,d*3.2);for(var i=0;i<7;i++)cur[i]+=(goal[i]-cur[i])*k;cam.position.set(cur[0],cur[1],cur[2]);look.set(cur[3],cur[4],cur[5]);cam.aspect=W/H;var ds=cam.position.distanceTo(look),hw=cur[6];if(goal[7])hw=Math.max(hw,goal[7]*W/H);cam.fov=2*Math.atan(hw/ds*H/W)*180/Math.PI;cam.updateProjectionMatrix();cam.lookAt(look);}
var tt=0;return{
 init:function(c){try{if(/flat/.test(location.search))throw 0;R=new T.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});}catch(e){R=window.Flat(c);}R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;mkGrain();peg();build();},
 size:function(w,h,pr){W=w;H=h;R.setPixelRatio(1);R.setSize(Math.round(w*pr),Math.round(h*pr),false);},
 /* a slow computer: smaller picture, then no shadows */
 tune:function(){var f=performance.now();for(var i=0;i<4;i++)R.render(scene,cam);R.getContext().finish();ms=(performance.now()-f)/4;return ms;},easy:function(){R.shadowMap.enabled=false;sun.castShadow=false;scene.traverse(function(m){if(m.material)m.material.needsUpdate=true;});},
 draw:function(d,live){tt+=d;aim(d);bunt.forEach(function(b,i){b.rotation.x=Math.sin(tt*2.2+i)*.22;});bunt.boat.rotation.z=Math.sin(tt)*.05;pearl.tick(d,live);mega.tick(d,live);[pearl,mega].forEach(function(s){s.bulbs.forEach(function(b,i){b.material.color.set((i+Math.floor(tt*3))%3?'#ffe9a3':'#ff9a3d');});});R.render(scene,cam);},
 px:function(x,y,z){var v=new T.Vector3(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H];},night:night,view:view,person:person,get pearl(){return pearl;},get mega(){return mega;},T:T,mat:mat,box:box,cyl:cyl,ball:ball,add:function(m){scene.add(m);return m;},rem:function(m){scene.remove(m);},sp:sp,H:function(){return H;},cv:cv};
})();
