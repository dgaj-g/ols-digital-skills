/* cast.js: what every part shares: the clip on the screen, MegaMax's advert, clip pictures, and the people sitting in the street. */
var SC={};
function live(k){Toy.pearl.cut(k);Hold.cut(k);FX.cut();TL.els.forEach(function(e,i){e.className='tile'+(TL.k[i]===k?' on':'');});}
function dims(){TL.k.forEach(function(k,i){var a=Hold.h[k]==null?99:Hold.n-Hold.h[k];TL.els[i].querySelector('.dim').style.transform='scaleY('+(a>=4||k===Hold.k?0:1-a/4)+')';});}

/* what MegaMax shows: the same bang again and again */
function megaAd(on){var m=Toy.mega;m.cut(null);var n=0;clearInterval(megaAd.i);function dr(){n++;m.words(function(x){var b=n%4;x.fillStyle=['#ffd23f','#ff7a3d','#ffd23f','#8a5cd0'][b];x.fillRect(0,0,640,360);x.save();x.translate(320,180);x.fillStyle=b===3?'#ffd23f':'#e8123c';x.beginPath();for(var i=0;i<24;i++){var r=i%2?90+b*20:165+b*30,a=i/24*6.283;x.lineTo(Math.cos(a)*r*1.5,Math.sin(a)*r);}x.fill();x.fillStyle='#fff';x.font='900 '+(b===3?88:120)+'px Nunito';x.textAlign='center';x.textBaseline='middle';x.fillText(['BANG!','BOOM!','BANG!','MEGAMAX'][b],0,8);x.restore();});}dr();megaAd.i=setInterval(dr,900);}
var IM={};function im(k){if(!IM[k]){IM[k]=new Image();IM[k].src=Clips.base+k+'.jpg';}return IM[k];}
function cell(k,i,x,y,w,h){var m=im(k);if(k==='moon'&&i===1)i=2;/* that frame is a blank flash */ox.fillStyle='#111';ox.fillRect(x,y,w,h);if(m.complete&&m.naturalWidth)ox.drawImage(m,i*m.naturalWidth/6,0,m.naturalWidth/6,m.naturalHeight,x,y,w,h);}
function crowd(n,o){for(var i=0;i<n;i++)seat(o);}
function seat(o){var used={};Street.P.forEach(function(p){if(p.seat!=null)used[p.seat]=1;});for(var i=0;i<16&&used[i];i++);if(i>15)return null;var q=Street.spot(i),p=Street.add({x:o&&o.now?q[0]:-10.5,z:o&&o.now?q[1]:3,look:o&&o.look});p.seat=i;if(o&&o.now){p.st='watch';Street.face(p,Toy.pearl);}else Street.go(p,q[0],q[1],function(){p.st='watch';Street.face(p,Toy.pearl);});return p;}
function watching(){return Street.P.filter(function(p){return p.seat!=null;});}
function leave(p,t){p.seat=null;p.face('bored');Street.say(p,t,1500);Street.enter(p,Toy.mega,function(){FX.bad();});}

/* a score in an extra is kept the moment the go ends */
function best_(id,n){if(S.st!=='x-'+id)return;n=Math.round(n)||0;S.now=Math.max(S.now||0,n);S.lv=S.lv||{};S.lv[id]=Math.max(S.lv[id]||0,n);if(HOST)HOST.best(id,n);}
/* long words broken into lines that fit */
function wrap(x,s,max){var out=[],l='';s.split(' ').forEach(function(q){if(x.measureText(l+' '+q).width>max&&l){out.push(l);l=q;}else l=l?l+' '+q:q;});out.push(l);return out;}
