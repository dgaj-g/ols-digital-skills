/* help.js: "Stuck? Show me". It works out the one next thing to do from what is on the page now, rings it, shows where it goes and says why.
   Every part sets HINT to a function that returns that step. On her own page the help stays open and follows her; in a race the game stops until she does it.
   HELPDO is the same step for the help-only player: if the ring is wrong, that player gets stuck, and the gate fails. */
window.HINT=null;window.FOLLOW=0;window.HELPDO=null;window.HP={};
(function(g){'use strict';
 const Z=s=>document.querySelector(s),B=Z('#help'),RING=Z('#ring'),TIP=Z('#tip'),GH=Z('#ghost');let on=0,held=0,sig='';
 const vis=e=>!!(e&&e.getClientRects().length&&!e.hidden),rc=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}},mid=r=>({x:r.x+r.w/2,y:r.y+r.h/2});
 const at=(P,x,y)=>{const r=P.svg.getBoundingClientRect(),c=P.C||{x:PW/2,y:PH/2,k:1};return{x:r.left+(((x-c.x)*c.k)/PW+.5)*r.width,y:r.top+(((y-c.y)*c.k)/PH+.5)*r.height}};
 const area=(P,x,y,w,h)=>{const a=at(P,x-w/2,y-h),b=at(P,x+w/2,y),r=rc(P.el),l=Math.max(r.x,a.x),t=Math.max(r.y,a.y);return{x:l,y:t,w:Math.min(r.x+r.w,b.x)-l,h:Math.min(r.y+r.h,b.y)-t}};
 const N=k=>k==='zadie'?'Zadie':k==='bowl'?'Kevin':'the '+NAME[k];
 HP.wait=t=>({r:null,tip:t,do:{k:'wait'}});
 HP.hit=(e,t)=>{e=typeof e==='string'?Z(e):e;if(!vis(e))return null;const r=rc(e),m=mid(r);return{r,tip:t,do:{k:'click',x:m.x,y:m.y}}};
 HP.type=(q,text,t)=>{const e=Z(q);if(!vis(e))return null;const r=rc(e),m=mid(r);if(document.activeElement!==e)return{r,tip:t,do:{k:'click',x:m.x,y:m.y}};if(!e.value.trim())return{r,tip:t,do:{k:'type',text}};return{r,tip:'Finish your words, then press <b>Enter</b>.',do:{k:'key',key:'Enter'}}};
 /* a thing from the bar into panel P, so that its feet land at y */
 HP.bring=(k,P,x,y,t,h)=>{const e=Z(`#shelf .it[data-k="${k}"]`);if(!vis(e)){const b=Z('#tabs [data-tab=Elements]');return vis(b)&&!b.classList.contains('on')?HP.hit(b,'Open <b>Elements</b>. All the things are in there.'):null}e.scrollIntoView({block:'nearest',inline:'nearest'});h=h||HT[k];const m=mid(rc(e)),q=at(P,x,Math.max(12,Math.min(PH-8,y-h/2)));return{r:rc(e),gh:area(P,x,y,h*(AR[k]||1),h),tip:t||`Drag <b>${N(k)}</b> into the pink box.`,do:{k:'drag',x:m.x,y:m.y,x2:q.x,y2:q.y}}};
 /* the point clicked must be on the thing itself, not on something in front of it */
 HP.sel=(l,t)=>{let m=at(l.P,l.x,l.y-l.h*.45);const w=l.k==='zadie'?50:l.w;out:for(const v of [.45,.6,.3,.75,.15])for(const u of [0,-.2,.2,-.35,.35,-.45,.45]){const q=at(l.P,l.x+u*w,l.y-l.h*v),e=document.elementFromPoint(q.x,q.y),y=e&&e.closest&&e.closest('.ly');if(y&&y===l.g){m=q;break out}}return{r:area(l.P,l.x,l.y,l.k==='zadie'?70:l.w,l.h),tip:t||`Click <b>${N(l.k)}</b> to choose ${l.k==='zadie'?'her':l.k==='bowl'?'him':'it'}.`,do:{k:'click',x:m.x,y:m.y}}};
 HP.shift=(l,x,y,t)=>{const a=at(l.P,l.x,l.y-l.h*.45),b=at(l.P,x,y-l.h*.45);return{r:area(l.P,l.x,l.y,l.k==='zadie'?70:l.w,l.h),gh:area(l.P,x,y,l.k==='zadie'?70:l.w,l.h),tip:t,do:{k:'drag',x:a.x,y:a.y,x2:b.x,y2:b.y}}};
 HP.size=(l,h,t)=>{if(SEL!==l)return HP.sel(l,`Click <b>${N(l.k)}</b>. A blue frame comes up.`);const e=Z('.frame .hd');if(!vis(e))return null;const r=rc(e),m=mid(r),s=h/l.h,p=l.P.pt({clientX:m.x,clientY:m.y}),top=l.y-l.h,d=Math.hypot(p.x-l.x,p.y-top),q=at(l.P,l.x+d*s,top);return{r,tip:t,do:{k:'drag',x:m.x,y:m.y,x2:q.x,y2:q.y}}};
 HP.tool=(l,n,t)=>SEL!==l?HP.sel(l):HP.hit(`#tools [data-t=${n}]`,t);
 HP.tab=(n,t)=>{const b=Z(`#tabs [data-tab=${n}]`);return vis(b)&&!b.classList.contains('on')?HP.hit(b,t||`Open <b>${n}</b>.`):null};
 HP.cur=(P,t)=>{if(UI.cur===P)return null;const r=rc(P.el);return{r,tip:t||'Click this panel to work on it.',do:{k:'click',x:r.x+r.w*.94,y:r.y+r.h*.4}}};
 HP.panel=(P,Q,t)=>{const a=rc(P.el),b=rc(Q.el),m=mid(a),n=mid(b);return{r:a,gh:b,tip:t,do:{k:'drag',x:m.x,y:m.y,x2:n.x,y2:n.y}}};
 function step(){const c=Z('#card');if(c.classList.contains('on')){const B=[...c.querySelectorAll('button')],b=B.pop();return HP.hit(b,B.length?`Click <b>${B[0].textContent}</b> to play again. Click <b>${b.textContent}</b> to go on.`:`Read this, then click <b>${b.textContent}</b>${/\?$/.test(b.textContent)?'':'.'}`)}
  let s=null;if(g.HINT)s=HINT();if(s)return s;const b=Z('#go');if(vis(b))return HP.hit(b,`This one is done. Click <b>${b.textContent}</b>${/\?$/.test(b.textContent)?'':'.'}`);return HP.wait('Just watch this bit. Your turn is coming.')}
 function box(e,r,p){if(!r){e.style.display='none';return}const x=Math.max(2,r.x-p),y=Math.max(2,r.y-p),X=Math.min(innerWidth-2,r.x+r.w+p),Y=Math.min(innerHeight-2,r.y+r.h+p);e.style.cssText=`display:block;left:${x}px;top:${y}px;width:${Math.max(12,X-x)}px;height:${Math.max(12,Y-y)}px`}
 function hide(){RING.style.display=GH.style.display=TIP.style.display='none'}
 function show(s){box(RING,s.r,6);box(GH,s.gh,0);if(TIP.innerHTML!==s.tip)TIP.innerHTML=s.tip;TIP.style.display='block';const w=TIP.offsetWidth,t=TIP.offsetHeight,W=innerWidth,H2=innerHeight,R=s.r||{x:W/2,y:H2*.4,w:0,h:0},SI=[...document.querySelectorAll('#shelf .it')].filter(vis).map(rc),inS=s.r&&SI.some(a=>Math.abs(a.x-R.x)<9&&Math.abs(a.y-R.y)<9),SR=inS?Math.max(...SI.map(a=>a.x+a.w)):0,C=[[inS&&SR+w+20<W?SR+14:R.x+R.w+14,R.y+R.h/2-t/2],[R.x+R.w/2-w/2,R.y-t-14],[R.x+R.w/2-w/2,R.y+R.h+14],[R.x-w-14,R.y+R.h/2-t/2],[W/2-w/2,52],[W/2-w/2,H2-t-8],[8,H2*.4],[W-w-8,H2*.4]],avoid=[R,s.gh,rc(B),rc(Z('#job'))].concat([...document.querySelectorAll(document.querySelector('#card.on')?'#card h2,#card>div>div':'.bub,#go,#wd,#wd0,#wd1,.sees'+(window.PART==='questions'?',#shelf button':''))].filter(vis).map(rc)).concat(inS?SI:[]).filter(Boolean);let best=null;
  C.forEach((c,n)=>{const x=Math.max(6,Math.min(W-w-6,c[0])),y=Math.max(6,Math.min(H2-t-6,c[1]));let bad=s.r?n:(n===5?0:40);avoid.forEach(a=>{bad+=Math.max(0,Math.min(x+w,a.x+a.w+6)-Math.max(x,a.x-6))*Math.max(0,Math.min(y+t,a.y+a.h+6)-Math.max(y,a.y-6))/200});if(!best||bad<best[2])best=[x,y,bad]});TIP.style.left=best[0]+'px';TIP.style.top=best[1]+'px'}
 function shut(){on=0;sig='';g.HELPON=0;g.HELPSTOP=0;g.HELPDO=null;hide();B.textContent='Stuck? Show me'}
 function run(){if(!on||held)return;try{const s=step(),q=JSON.stringify(s);if(q===sig)return;sig=q;const w=s.do.k==='wait';g.HELPON=w?0:1;g.HELPSTOP=!w&&!g.FOLLOW?1:0;s.do.tip=s.tip;g.HELPDO=s.do;show(s)}catch(e){g.HELPERR=String(e&&e.stack||e)}}
 function open(){on=1;sig='';B.textContent='Got it';run()}
 addEventListener('pointerdown',e=>{held=1;if(!on||B.contains(e.target))return;if(!g.FOLLOW&&!(g.HELPDO&&HELPDO.k==='wait'))shut();else{g.HELPDO=null;sig='';hide()}},true);
 ['pointerup','pointercancel'].forEach(k=>addEventListener(k,()=>{held=0},true));
 addEventListener('keydown',()=>{if(on&&!g.FOLLOW)shut()},true);
 B.onpointerdown=e=>{e.stopPropagation();e.preventDefault()};B.onclick=()=>on?shut():open();B.tabIndex=-1;
 REAL.every(run,200);g.HELP={open,shut,step,get on(){return on}};
})(window);
