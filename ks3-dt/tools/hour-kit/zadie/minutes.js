/* node minutes.js : the hour for a careful and a quick pupil, from shots/edge_hour_1366x379.json (tools/hour.js).
   COUNTED: scenes that play by themselves, words on each card, every click, drag and typed word that the shortest way through needs.
   JUDGED: reading speed, seconds a pupil needs to find a tool in the editor, time spent choosing (THINK), losses, warm-up, end questions. No child has played it yet. */
require('fs').mkdirSync(process.env.SHOTS||require('os').tmpdir()+'/zadie-shots',{recursive:true});const fs=require('fs');const R=JSON.parse(fs.readFileSync((process.env.SHOTS||require('os').tmpdir()+'/zadie-shots')+'/edge_hour_1366x379.json'));
const P={quick:{read:4.3,click:1.5,tool:2.6,drag:3.2,cps:2.6,think:1,loss:25,losses:4,warm:3,end:4,menu:8},careful:{read:2.7,click:2.5,tool:4.5,drag:5,cps:1.3,think:1.6,loss:35,losses:6,warm:4,end:6,menu:15}};
/* THINK: seconds a quick pupil spends deciding, which the robot does not (it copies the help). */
const THINK={edge:30,bridge:25,run:60,hide:60,questions:70,peek:150,rubber:60,mine:360,two:210,'x-duel':60,'x-guess':150,'x-bus':90,'x-big':0,'x-kevin':240,'x-swan':240};
const LONG={quick:75,careful:50};
const wc=t=>t?t.replace(/<[^>]+>/g,'').trim().split(/\s+/).filter(Boolean).length:0;
const part=(k,p)=>{const q=P[p];if(k==='x-big')return LONG[p];const L=R.filter(r=>r.scr===k);if(!L.length)throw Error('no record of '+k);let s=0,last='';L.forEach((r,i)=>{const n=L[i+1]?L[i+1].t-r.t:0;if(r.say&&r.say!==last){s+=wc(r.say)/q.read;last=r.say;}
 s+=r.k==='wait'||r.k==='until'?Math.min(n,25):r.k==='drag'||r.k==='slide'?q.drag:r.k==='type'?2+r.n/q.cps:r.ed?q.tool:q.click;});return s+THINK[k]*q.think;};
const MAIN=['edge','bridge','run','hide','questions','peek','rubber','mine','two'],X=['x-duel','x-guess','x-bus','x-big','x-kevin','x-swan'],m=s=>(s/60).toFixed(1);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n)};
for(const p of['quick','careful']){const q=P[p],a=MAIN.map(k=>[k,part(k,p)]),x=X.map(k=>[k,part(k,p)]),sum=b=>b.reduce((n,z)=>n+z[1],0),story=sum(a),loss=q.losses*q.loss,warm=q.warm*60,end=q.end*60,room=3600-story-loss-warm-end,T=Object.fromEntries(x);
 console.log('\n'+p.toUpperCase()+'\n story '+m(story)+': '+a.map(z=>z[0]+' '+m(z[1])).join(', ')+'\n losses '+m(loss)+', warm-up '+q.warm+', end '+q.end+'; room for More to try '+m(room)+'; one go each: '+x.map(z=>z[0].slice(2)+' '+m(z[1])).join(', '));
 if(p==='quick'){ok('quick: story, warm-up and losses are 30 minutes or more ('+m(story+warm+loss)+')',story+warm+loss>=1800);const gold=2*T['x-duel']+1.5*T['x-guess']+1.5*T['x-bus']+4*T['x-big']+T['x-kevin']+T['x-swan']+11*q.menu;ok('quick: gold in all six holds the rest of the hour ('+m(gold)+' for '+m(room)+')',gold>=room);const least=Math.max(T['x-swan']+q.menu,1.5*T['x-bus']+1.5*q.menu,2*T['x-duel']+2*q.menu,1.5*T['x-guess']+1.5*q.menu);ok('quick: without any one of the six it still holds ('+m(gold-least)+')',gold-least>=room);ok('control: one go of each runs out',sum(x)+6*q.menu<room);}
 else ok('careful: everything fits in 60 minutes',room>=0);}
console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0);
