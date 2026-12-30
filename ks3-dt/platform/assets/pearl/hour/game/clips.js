/* clips.js: every clip, what it is really like, and the player that cuts between them.
   m = mood marks 0..3: f funny, l love, s scary, w wow, d sad. dull:1 = nothing happens. end:1 = gives the ending away. */
var CL={
weld:{f:'W',n:1.5,t:'Sparks fly',m:{w:1}},panel:{f:'W',n:3,t:'Clever cat',m:{f:1}},barn:{f:'W',n:3.6,t:'A parked ship',m:{},dull:1},dogin:{f:'W',n:4.2,t:'Someone comes in',m:{s:1}},list:{f:'W',n:2.4,t:'A list',m:{},dull:1},
shock:{f:'W',n:3.3,t:'Cat gets a shock',m:{s:1,f:2}},window:{f:'W',n:3.1,t:'Face at the window',m:{f:3}},heart:{f:'W',n:1.05,t:'Heart eyes',m:{l:3,f:1}},wave:{f:'W',n:2,t:'Hello, dog!',m:{f:2,l:2}},horn:{f:'W',n:1.6,t:'Toot!',m:{f:2}},
slide:{f:'W',n:2.4,t:'Surprise slide',m:{f:2}},scream:{f:'W',n:1.75,t:'Cat screams',m:{s:3}},button:{f:'W',n:5.1,t:'The red button',m:{w:1,f:1}},sad:{f:'W',n:2.4,t:'Sorry eyes',m:{d:3,l:2}},side:{f:'W',n:3,t:'Cat stares',m:{}},
launch:{f:'W',n:2.5,t:'Blast off',m:{w:3}},tumble:{f:'W',n:.93,t:'Thrown about',m:{f:2,w:1}},moon:{f:'W',n:4.3,t:'To the moon',m:{w:3,l:1}},alarm:{f:'W',n:3.55,t:'Red alarm',m:{s:3}},chute:{f:'W',n:.98,t:'Press it!',m:{w:1}},
brolly:{f:'W',n:2.2,t:'An umbrella?',m:{f:3}},panic:{f:'W',n:2.6,t:'Panic!',m:{s:2,f:1}},bits:{f:'W',n:3.7,t:'It falls to bits',m:{w:2,s:1}},goose:{f:'W',n:1.2,t:'A goose!',m:{f:3}},spin:{f:'W',n:2.9,t:'Spinning down',m:{s:2,w:2}},
squash:{f:'W',n:.9,t:'Squashed cat',m:{f:3}},wings:{f:'W',n:1.6,t:'Dragon wings',m:{w:3,s:1}},flap:{f:'W',n:3.3,t:'Flapping',m:{f:1,w:1}},rip:{f:'W',n:5.8,t:'The wing rips',m:{s:3}},team:{f:'W',n:4.5,t:'Best friends',m:{l:2,f:1}},
high:{f:'W',n:1.25,t:'Flying high',m:{w:2}},crash:{f:'W',n:3.5,t:'The crash',m:{w:3},end:1},tick:{f:'W',n:4.5,t:'How it ends',m:{f:2},end:1},
ice:{f:'S',n:3,t:'Icy trees',m:{s:1}},peak:{f:'S',n:4,t:'Mountain top',m:{w:3}},dog:{f:'S',n:4.7,t:'Little dog',m:{l:3,f:1}},laugh:{f:'S',n:3.4,t:'She laughs',m:{l:2,f:2}},sniff:{f:'S',n:3.5,t:'Good dog',m:{l:2,f:1}},
think:{f:'S',n:4,t:'She thinks',m:{l:1}},cloud:{f:'S',n:4,t:'Sea of cloud',m:{w:3}},wood:{f:'S',n:4,t:'Dark wood',m:{s:2}},lost:{f:'S',n:4,t:'Lost',m:{s:2,d:1}},foot:{f:'S',n:3,t:'What is that?',m:{s:3}},above:{f:'S',n:1.9,t:'Something above',m:{s:2}},
face:{f:'S',n:5.6,t:'It looks down',m:{s:3,w:2}},giant:{f:'S',n:4.5,t:'The giant',m:{s:2,w:3}},bow:{f:'S',n:3,t:'She bows',m:{w:1,d:1}},ribs:{f:'S',n:2.9,t:'Under the giant',m:{w:3}},blow:{f:'S',n:4,t:'Blue breath',m:{w:3}},
fire:{f:'S',n:3.6,t:'Fire!',m:{w:2,s:1}},glow:{f:'S',n:2.1,t:'She smiles',m:{l:2}},paw:{f:'S',n:3.5,t:'Run!',m:{s:3}},angry:{f:'S',n:3.6,t:'Not happy',m:{s:1,f:1}},sprite:{f:'S',n:2.5,t:'Dog and light',m:{f:2,w:1,l:2}},legs:{f:'S',n:2.5,t:'Shapes in fog',m:{s:3}},
valley:{f:'S',n:2.8,t:'Winter ends',m:{w:3},end:1},bloom:{f:'S',n:2.9,t:'Flowers open',m:{l:1,w:1},end:1},sun:{f:'S',n:4,t:'Home in the sun',m:{l:2,w:2},end:1}};
var Clips=(function(){
 var V={},base='clips/';
 function get(k){if(V[k])return V[k];var v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=base+k+'.webm';var o=V[k]={v:v,k:k,ok:0,bad:0,tex:null,img:null};
  v.addEventListener('loadeddata',function(){o.ok=1;});v.addEventListener('error',function(){o.bad=1;});
  o.tex=new THREE.VideoTexture(v);o.tex.minFilter=THREE.LinearFilter;o.tex.generateMipmaps=false;
  o.still=new THREE.TextureLoader().load(base+k+'.jpg');o.still.minFilter=THREE.LinearFilter;o.still.generateMipmaps=false;return o;}
 return{get:get,load:function(a){return Promise.all(a.map(function(k){var o=get(k);return new Promise(function(r){var n=0;(function w(){if(o.ok||o.bad||n++>60)return r();setTimeout(w,60);})();});}));},all:V,base:base};
})();
