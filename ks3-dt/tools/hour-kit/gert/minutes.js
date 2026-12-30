/* node minutes.js : the hour for a careful and a quick pupil, from shots/sign_hour_1366x379.json (tools/hour.js).
   COUNTED: scenes that play by themselves, words on each card, every click, drag and typed word that the shortest way through needs.
   JUDGED: reading speed, seconds a pupil needs to find a tool in the editor, time spent choosing (THINK), losses, warm-up, end questions. No child has played it yet. */
require('fs').mkdirSync(process.env.SHOTS||require('os').tmpdir()+'/hotel-shots',{recursive:true});const fs=require('fs');const R=JSON.parse(fs.readFileSync((process.env.SHOTS||require('os').tmpdir()+'/hotel-shots')+'/sign_hour_1366x379.json'));
const P={quick:{read:4.3,click:1.5,tool:2.6,drag:3.2,cps:2.6,think:1,loss:25,losses:4,warm:3,end:4,menu:8},careful:{read:2.7,click:2.5,tool:4.5,drag:5,cps:1.3,think:1.6,loss:35,losses:6,warm:4,end:6,menu:15}};
/* THINK: seconds a quick pupil spends deciding, which the robot does not (it copies the help). */
const THINK={sign:40,dark:50,cat:45,bears:50,button:120,sneak:60,race:60,sorry:90,mine:150,wreck:60,own:330,'x-mirror':20,'x-rush':20,'x-bonk':10,'x-boo':15,'x-tricks':120,'x-town':300};
const wc=t=>t?t.replace(/<[^>]+>/g,'').trim().split(/\s+/).filter(Boolean).length:0;
const part=(k,p)=>{const q=P[p];const L=R.filter(r=>r.scr===k);if(!L.length)throw Error('no record of '+k);let s=0,last='';L.forEach((r,i)=>{const n=L[i+1]?L[i+1].t-r.t:0;let rd=0;if(r.say&&r.say!==last){rd=wc(r.say)/q.read;last=r.say;}
 /* a line that is said while the scene plays by itself is read during the scene, not after it */
 if(r.k==='wait'||r.k==='until'){s+=Math.max(Math.min(n,25),rd);return;}s+=rd;
 s+=r.k==='drag'||r.k==='slide'?q.drag:r.k==='type'?2+r.n/q.cps:r.ed?q.tool:q.click;});return s+THINK[k]*q.think;};
/* the story goes round these two parts for a pupil who is slower (build/hour/lesson.js, ROUND) */
const ROUND=eval('('+/var ROUND = (\{[^}]*\})/.exec(fs.readFileSync(__dirname+'/../build/hour/lesson.js','utf8'))[1]+')');
const MAIN=['sign','dark','cat','bears','button','sneak','race','sorry','mine','wreck','own'],X=['x-mirror','x-rush','x-bonk','x-boo','x-tricks','x-town'],m=s=>(s/60).toFixed(1);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n)};
for(const p of['quick','careful']){const q=P[p],at={v:q.warm},a=MAIN.map(k=>[k,part(k,p)]).filter(z=>{if(ROUND[z[0]]&&at.v>ROUND[z[0]])return false;at.v+=z[1]/60+q.losses*q.loss/60/MAIN.length;return true}),x=X.map(k=>[k,part(k,p)]),sum=b=>b.reduce((n,z)=>n+z[1],0),story=sum(a),loss=q.losses*q.loss,warm=q.warm*60,end=q.end*60,room=3600-story-loss-warm-end,T=Object.fromEntries(x);
 console.log('\n'+p.toUpperCase()+'\n story '+m(story)+': '+a.map(z=>z[0]+' '+m(z[1])).join(', ')+'\n losses '+m(loss)+', warm-up '+q.warm+', end '+q.end+'; room for More to try '+m(room)+'; one go each: '+x.map(z=>z[0].slice(2)+' '+m(z[1])).join(', '));
 if(p==='quick'){ok('quick: story, warm-up and losses are 30 minutes or more ('+m(story+warm+loss)+')',story+warm+loss>=1800);const G={'x-mirror':2,'x-rush':1.5,'x-bonk':2,'x-boo':2,'x-tricks':1.5,'x-town':1},gone=k=>G[k]*(T[k]+q.menu),gold=X.reduce((n,k)=>n+gone(k),0);ok('quick: gold in all six holds the rest of the hour ('+m(gold)+' for '+m(room)+')',gold>=room);const least=Math.max(...X.map(gone));ok('quick: without any one of the six it still holds ('+m(gold-least)+')',gold-least>=room);ok('control: with no More to try a quick pupil would have nothing to do',room>0);}
 else{/* she may stop her own page whenever she likes, so what counts is the time left for making it */const left=3600-warm-end-loss*a.length/MAIN.length-(story-a[a.length-1][1]);ok('careful: '+m(left)+' minutes are left for her own page (8 or more)',left>=480);}}
console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0);
