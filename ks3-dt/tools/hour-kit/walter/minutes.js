/* node minutes.js : the hour for a careful and a quick pupil, from shots/start_hour_1366x379.json (tools/hour.js).
   COUNTED: scenes that play by themselves, words on each card, every click, drag and typed word that the shortest way through needs.
   JUDGED: reading speed, seconds a pupil needs to find a tool in the editor, time spent choosing (THINK), losses, warm-up, end questions. No child has played it yet. */
require('fs').mkdirSync(process.env.SHOTS||require('os').tmpdir()+'/walter-shots',{recursive:true});const fs=require('fs');const R=JSON.parse(fs.readFileSync((process.env.SHOTS||require('os').tmpdir()+'/walter-shots')+'/start_hour_1366x379.json'));
const P={quick:{read:4.3,click:1.5,tool:2.6,drag:3.2,cps:2.6,think:1,loss:25,losses:4,warm:3,end:4,menu:8},careful:{read:2.7,click:2.5,tool:4.5,drag:5,cps:1.3,think:1.6,loss:35,losses:6,warm:4,end:6,menu:15}};
/* THINK: seconds a quick pupil spends deciding, which the robot does not (it copies the help). tug: 12 sausage tricks to answer, trying things to see which dogs look.
   words: three words that make people pick him, a look round the fonts. rush: three odd shapes against the clock. night: finding what the dark hides, moving her with the headlights. end/door: reading who came. mine: choosing one of five dogs, a layout, a name for the board, colours and pictures, then one fix after the test. */
const THINK={start:10,tug:75,words:60,rush:60,night:60,prank:55,end:30,door:50,mine:200,'x-pepper':60,'x-sid':50,'x-dawn':45,'x-job':80,'x-long':0};
const LONG={quick:150,careful:90};
const wc=t=>t?t.replace(/<[^>]+>/g,'').trim().split(/\s+/).filter(Boolean).length:0;
const part=(k,p)=>{const q=P[p];if(k==='x-long')return LONG[p];const L=R.filter(r=>r.scr===k);if(!L.length)throw Error('no record of '+k);let s=0,last='';L.forEach((r,i)=>{const n=L[i+1]?L[i+1].t-r.t:0;if(r.say&&r.say!==last){s+=wc(r.say)/q.read;last=r.say;}
 s+=r.k==='wait'||r.k==='until'?Math.min(n,25):r.k==='drag'||r.k==='slide'?q.drag:r.k==='type'?2+r.n/q.cps:r.ed?q.tool:q.click;});return s+THINK[k]*q.think;};
const MAIN=['start','tug','words','rush','night','prank','end','door','mine'],X=['x-pepper','x-sid','x-dawn','x-job','x-long'],m=s=>(s/60).toFixed(1);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n)};
for(const p of['quick','careful']){const q=P[p],a=MAIN.map(k=>[k,part(k,p)]),x=X.map(k=>[k,part(k,p)]),sum=b=>b.reduce((n,z)=>n+z[1],0),story=sum(a),loss=q.losses*q.loss,warm=q.warm*60,end=q.end*60,room=3600-story-loss-warm-end,T=Object.fromEntries(x);
 console.log('\n'+p.toUpperCase()+'\n story '+m(story)+': '+a.map(z=>z[0]+' '+m(z[1])).join(', ')+'\n losses '+m(loss)+', warm-up '+q.warm+', end '+q.end+'; room for More to try '+m(room)+'; one go each: '+x.map(z=>z[0].slice(2)+' '+m(z[1])).join(', '));
 if(p==='quick'){ok('quick: story, warm-up and losses are 30 minutes or more ('+m(story+warm+loss)+')',story+warm+loss>=1800);const gold=2*T['x-pepper']+2*T['x-sid']+1.6*T['x-dawn']+4*T['x-job']+3*T['x-long']+13*q.menu;ok('quick: gold in all five holds the rest of the hour ('+m(gold)+' for '+m(room)+')',gold>=room);ok('quick: without the least favourite it still holds',gold-2*T['x-sid']>=room);ok('control: one go of each runs out',sum(x)+5*q.menu<room);}
 else ok('careful: everything fits in 60 minutes',room>=0);}
console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0);
