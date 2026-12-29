/* node minutes.js <records folder> : the full hour for a careful and a quick pupil.
   COUNTED from the walk records (a program playing by the help button; no child has played): seconds the game itself takes, words, drags, clicks, pictures taken.
   JUDGED: how long a pupil needs for each of those, losses, warm-up, end questions, and choosing on the menu. */
const fs=require('fs'),path=require('path'),dir=process.argv[2]||'rec2',V='1366x379';
const MAIN=['start','make','spit','laugh','drop','sneak','licked','inside','chase','scene','show'],X=['run','sticky','cake','climb','free'];
const P={quick:{read:4.3,again:.5,drag:1.9,click:1,pic:.5,loss:20,losses:4,warm:3,end:4,menu:8},careful:{read:2.7,again:1,drag:3,click:1.8,pic:1,loss:35,losses:6,warm:4,end:6,menu:15}};
/* LIVE: the game runs in real time here, so the pupil's own speed cannot stretch it. CLOCK: a pupil can never spend longer than the clock (seconds, by part). */
const LIVE=/into a new pose|Same pose again|He did not see|Keep leaping|drag down and let go|Run|Jump|throat|sucking your clay|Do what Gulp shouts|Move your mouse onto|^Roll up/i,CLOCK={drop:300,sneak:75,licked:75,chase:110,scene:170,spit:110};
/* PACE: the program plays these two far longer than a pupil can. cake: seconds one go lasts for a middling and a careful player, from cakesim.py; sticky: two rounds and one round of its 55-second clock. */
const PACE={cake:{quick:57,careful:35},sticky:{quick:110,careful:55}};
const rec=k=>{const d=JSON.parse(fs.readFileSync(path.join(dir,k+'_help_'+V+'.json')));if(d.stop!=='done'&&!(d.stop==='time'&&PACE[k]))throw Error(k+' did not finish');return d;};
const wc=t=>t?t.trim().split(/\s+/).length:0,stem=t=>t.replace(/[\d.]+/g,'#');
const secs=(k,p)=>{const d=rec(k),q=P[p],seen={};let free=0,ck=0,last='';d.states.forEach((x,i)=>{const n=((d.states[i+1]||x).t-x.t),key=stem(x.job+'|'+x.sub);let c=n;
  if(key!==last){c+=seen[key]?q.again:wc(x.job+' '+x.sub+' '+x.row.join(' '))/q.read;seen[key]=1;last=key;}
  if(x.ring&&!LIVE.test(x.job))c+=/^(Drag|Pull|Press on|Move)/i.test(x.tip)?q.drag*(1+(d.took?q.pic:0)):q.click;
  if(x.clock)ck+=c;else free+=c;});const all=free+(CLOCK[k]?Math.min(ck,CLOCK[k]):ck);return PACE[k]?Math.min(all,PACE[k][p]+15):all;};
const m=s=>(s/60).toFixed(1);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n);};const left={};
for(const p of['quick','careful']){const q=P[p],a=MAIN.map(k=>[k,secs(k,p)]),x=X.map(k=>[k,secs(k,p)]),sum=b=>b.reduce((n,z)=>n+z[1],0),story=sum(a),loss=q.losses*q.loss,warm=q.warm*60,end=q.end*60,room=3600-story-loss-warm-end,one=sum(x)+X.length*q.menu;left[p]=[room,one];
 console.log('\n'+p.toUpperCase()+'\n story '+m(story)+': '+a.map(z=>z[0]+' '+m(z[1])).join(', ')+'\n losses '+m(loss)+', warm-up '+q.warm+', end '+q.end+'\n room for More to try '+m(room)+'; one go of each holds '+m(one)+': '+x.map(z=>z[0]+' '+m(z[1])).join(', '));
 if(p==='quick'){ok('quick: story, warm-up and a few losses are 30 minutes or more',story+warm+loss>=1800);
  /* GOLD: seconds to reach three stars. run and climb from goes.js (a middling player, 6 goes: 11, 23, 44, 5, 23, 5 s without gold; climb about 25 s a go, gold in about one go of six); sticky: 100 things needs the second go; cake: 30 layers comes in about two goes of three for a middling player, first go short, so three goes; free: all eight dares in one film. */
  const T=Object.fromEntries(x),gold=T.run+120+T.climb+100+2*T.sticky+3*T.cake+T.free+5*q.menu,re=['inside','chase','scene'].reduce((n,k)=>n+a.find(z=>z[0]===k)[1],0);
  console.log(' all five to three stars '+m(gold)+'; going back to beat her score in three parts of the story '+m(re));
  ok('quick: three stars in all five, and going back to three parts of the story, hold the rest of the hour',gold+re>=room);
  ok('quick: without her least favourite of the five, a second film of her own and two more parts still hold it',gold-2*T.sticky-q.menu+T.free+re+a.find(z=>z[0]==='laugh')[1]+a.find(z=>z[0]==='show')[1]>=room);
  ok('control: one go of each and nothing else runs out',one<room);}
 else ok('careful: story, losses, warm-up and end questions fit in 60 minutes',room>=0);}
console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0);
