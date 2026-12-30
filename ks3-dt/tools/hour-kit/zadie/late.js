/* the parts that can be lost: a pupil who does nothing (or is caught) must see a real loss, in words, then be offered another go, and the other go must start. Control: with the loss button hidden the check fails. */
const L=require('./lesson.js'),{ok,end}=L.score(),SH=process.env.SHOT;
/* part, words that prove the loss was shown, the button that offers another go */
const P=[['run',/caught her/i,/^Run again$/],['questions',/strikes|swan caught you/i,/^Try again$/],['rubber',/shoes are left/i,/^Try again$/],['bus',/Time is up/i,/^Try again$/]];
/* hide gives the next go by itself: the loss is told in words and the drawer opens again. The duel and the test readers have no clock: a pupil who waits there loses nothing. */
const hide=async(s,b)=>{const c=await b.createBrowserContext(),g=await c.newPage();await g.setViewport({width:1366,height:341});await g.goto(`http://localhost:${s.address().port}/hour/game.html?at=hide&one&speed=6`);let r=0;for(let i=0;i<120&&!r;i++){r=await g.evaluate(()=>{const k=[...document.querySelectorAll('#card button')].find(x=>x.offsetParent);if(k)k.click();return/Too late/.test(document.querySelector('#job').innerText)&&document.querySelectorAll('#shelf .it').length>3;});await L.sl(250);}await c.close();return r;};
(async()=>{const s=await L.serve(),b=await L.launch();
const go=async([at,say,btn],blind)=>{const c=await b.createBrowserContext(),g=await c.newPage(),e=[];g.on('pageerror',x=>e.push(x.message));await g.setViewport({width:1366,height:341});await g.goto(`http://localhost:${s.address().port}/hour/game.html?at=${at}&one&speed=${at==='rubber'?3:6}`);
 let lost=0,words='',back=0,t0=Date.now(),pre=0;while(Date.now()-t0<(blind?20000:80000)){const r=await g.evaluate((src,fl)=>{const B=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&!x.disabled&&x.id!=='help'),re=new RegExp(src,fl),a=B.find(x=>re.test(x.textContent.trim())),t=document.body.innerText.replace(/\s+/g,' ');
  /* cards that only open the part are passed by their own button */
  const k=[...document.querySelectorAll('#card button')].find(x=>x.offsetParent);return{t:t.slice(0,1500),a:!!a,an:a&&a.textContent.trim(),k:!!k,kn:k&&k.textContent.trim(),done:!!window.ALLDONE}},btn.source,btn.flags);
  if(r.a&&!blind&&!lost&&say.test(r.t)){lost=1;words=r.an;await L.sl(300);if(SH)await g.screenshot({path:SH+'/'+at+'.png'});await g.evaluate((src,fl)=>[...document.querySelectorAll('button')].find(x=>x.offsetParent&&new RegExp(src,fl).test(x.textContent.trim())).click(),btn.source,btn.flags);await L.sl(1500);continue;}
  if(lost&&!r.a){back=1;await L.sl(1500);break;}
  if(!lost&&r.k&&!blind){pre++;await g.evaluate(()=>[...document.querySelectorAll('#card button')].find(x=>x.offsetParent).click());}
  await L.sl(250);}
 const top=await g.evaluate(()=>document.querySelector('#top').innerText.replace(/\s+/g,' ').slice(0,110));if(SH&&!lost)await g.screenshot({path:SH+'/'+at+'_none.png'});await c.close();return{at,lost,words,back,pre,e,top};};
const want=process.argv[2]?P.filter(p=>p[0]===process.argv[2]):P,R=[];for(let i=0;i<want.length;i+=3)R.push(...await Promise.all(want.slice(i,i+3).map(x=>go(x))));
if(!process.argv[2])ok('hide: too late, told so, and the drawer is open for another go',await hide(s,b));R.forEach(r=>ok(`${r.at}: lost, told so, another go by “${r.words}”, and it starts`,r.lost&&r.back&&!r.e.length,r));if(!process.argv[2]){const c=await go(P[0],1);ok('control: with no answer to the loss the check fails',!(c.lost&&c.back));}
await b.close();s.close();process.exit(end());})();
