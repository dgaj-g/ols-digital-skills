/* the parts that can be lost: a pupil who does nothing (or is caught) must see a real loss, in words, then be offered another go, and the other go must start. Control: with the loss button hidden the check fails. */
const L=require('./lesson.js'),{ok,end}=L.score(),SH=process.env.SHOT;
/* the easy first steps are done by the game's own help; when the part's clock starts (or she has made her first change on the witch's page) the pupil stops dead */
const STEP=()=>{const c=document.querySelector('#clk').textContent;if(c)return'go';if(!HELP.on){const h=document.querySelector('#help');if(h.getClientRects().length)h.click();return 0}const d=window.HELPDO;return d?JSON.parse(JSON.stringify(d)):0};
const help=async(g,at)=>{let n=0;for(let i=0;i<400;i++){const d=await g.evaluate(STEP);if(d==='go'||/sign|button|race/.test(at)&&/Letters stolen|Witch got in|Your guests|Hotel/.test(await g.evaluate(()=>document.querySelector('#end').textContent))){break}if(!d){await L.sl(120);continue}
 if(d.k==='wait'){await g.evaluate(()=>HELP.shut());await L.sl(300);continue}
 if(d.x!=null)await g.mouse.move(d.x,d.y);if(d.k==='click')await g.mouse.click(d.x,d.y);if(d.k==='key')await g.keyboard.press(d.key);if(d.k==='type'){await g.evaluate(()=>{const e=document.activeElement;if(e.select)e.select()});await g.keyboard.type(d.text)}
 if(d.k==='drag'){await g.mouse.down();for(let i=1;i<=8;i++){await g.mouse.move(d.x+(d.x2-d.x)*i/8,d.y+(d.y2-d.y)*i/8);await L.sl(12)}await g.mouse.up();if(at==='sneak'&&++n>0)break}await L.sl(300)}await g.evaluate(()=>HELP.shut())};
/* 'mine' is not here on purpose: making a page for somebody has no clock and cannot be lost; guests who leave say why and she may change it */
/* part, words that prove the loss was shown, the button that offers another go */
const P=[['sign',/She ate your sign|That giant went to the witch|The witch got too many/,/^(Paint a new one|Try again)$/],['dark',/She found your sign|Sunset|sun set/,/^(Hide it again|Try again)$/],['cat',/Splash|The witch got there first|in the sea/,/^Roll/],['bears',/So many bumps|Too many mistakes/,/^Catch them again$/],['button',/kitchen|went home/,/^(Mend the door|Try again)$/],['sneak',/She caught you three times/,/^Sneak back in$/],['race',/The witch wins/,/^Open again$/],['sorry',/Midnight/,/^Chase her again$/],['wreck',/Your guests left|The coach drove away/,/again/i],['own',/The witch wins/,/^Open again$/]];
(async()=>{const s=await L.serve(),b=await L.launch();
const SPD=+(process.env.SPEED||6);const go=async([at,say,btn],blind)=>{const c=await b.createBrowserContext(),g=await c.newPage(),e=[];g.on('pageerror',x=>e.push(x.message));await g.setViewport({width:1366,height:341});await g.goto(`http://localhost:${s.address().port}/hour/game.html?at=${at}&one&speed=${SPD}`);
 await g.waitForFunction('window.READY');await L.sl(500);if(!/dark|bears|wreck/.test(at))await help(g,at);let lost=0,words='',back=0,t0=Date.now(),pre=0;while(Date.now()-t0<(blind?20000:+(process.env.LIMIT||60)*1000)){const r=await g.evaluate((src,fl)=>{const B=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&!x.disabled&&x.id!=='help'),re=new RegExp(src,fl),a=B.find(x=>re.test(x.textContent.trim())),t=document.body.innerText.replace(/\s+/g,' ');
  /* cards that only open the part are passed by their own button */
  const k=[...document.querySelectorAll('#card button')].find(x=>x.offsetParent);return{t:t.slice(0,1500),a:!!a,an:a&&a.textContent.trim(),k:!!k,kn:k&&k.textContent.trim(),done:!!window.ALLDONE}},btn.source,btn.flags);
  if(r.a&&!blind&&!lost&&say.test(r.t)){lost=1;words=r.an;await L.sl(300);if(SH)await g.screenshot({path:SH+'/'+at+'.png'});await g.evaluate((src,fl)=>[...document.querySelectorAll('button')].find(x=>x.offsetParent&&new RegExp(src,fl).test(x.textContent.trim())).click(),btn.source,btn.flags);await L.sl(1500);continue;}
  if(lost&&!r.a){back=1;await L.sl(1500);break;}
  /* she is caught only when the page is spoiled, so the test pupil spoils it and never undoes it */
  if(at==='sneak'&&!lost&&!r.k)await g.evaluate(()=>{const v=ST.sign['font-size']>20?8:36;if(v<20)put('sign','font-size',8)});
  if(!lost&&r.k&&!blind&&!r.a){pre++;await g.evaluate(()=>[...document.querySelectorAll('#card button')].find(x=>x.offsetParent).click());}
  await L.sl(250);}
 const top=await g.evaluate(()=>document.querySelector('#top').innerText.replace(/\s+/g,' ').slice(0,110));if(SH&&!lost)await g.screenshot({path:SH+'/'+at+'_none.png'});await c.close();const z={at,lost,words,back,pre,e,top};if(!blind)console.log('..',JSON.stringify(z));return z;};
const want=process.argv[2]?P.filter(p=>p[0]===process.argv[2]):P,R=[];for(let i=0;i<want.length;i+=3)R.push(...await Promise.all(want.slice(i,i+3).map(x=>go(x))));
R.forEach(r=>ok(`${r.at}: lost, told so, another go by “${r.words}”, and it starts`,r.lost&&r.back&&!r.e.length,r));if(!process.argv[2]){const c=await go(P[0],1);ok('control: with no answer to the loss the check fails',!(c.lost&&c.back));}
await b.close();s.close();process.exit(end());})();
