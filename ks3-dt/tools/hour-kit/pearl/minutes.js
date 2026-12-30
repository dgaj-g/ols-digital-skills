/* node minutes.js <records folder> : the full hour for a careful and a quick pupil.
   COUNTED from the walk records (a program playing by the help button; no child has played): seconds the game itself takes, words on each new card, clicks.
   JUDGED: how fast a pupil reads and clicks, the seconds a pupil needs where they must think (HAND), losses, warm-up, end questions, choosing on the menu. */
const fs=require('fs'),path=require('path'),dir=process.argv[2]||'rec2',V='1366x379';
const MAIN=['start','street','chop','dare','scary','beat','words','mine','poster','duel','trailer'],X=['xbeat','xdare','xscary','xduel','xtrailer'];
const P={quick:{read:4.3,again:.5,click:1,loss:25,losses:4,warm:3,end:4,menu:8},careful:{read:2.7,again:1,click:1.8,loss:35,losses:6,warm:4,end:6,menu:15}};
/* HAND: [job card this counts for, seconds for a quick pupil, for a careful one, clock in the game that nobody can pass]. The program does these at once; a person cannot.
   start: 15 hits with the cannon. street: read the shout, find two clips, watch the street, about 6 requests then the shouts until 80 people have come. scary: watch the ten clips and choose four for Dez, then three for his mum. words: six typed answers.
   poster: hunt through the film for the best picture, think of a few words, place the words and some stickers, make them bigger, again after the van, then move the lamp onto every word (6 s quick, 11 s careful).
   duel: compare four names, four walls. trailer: pick clips from two trays, trim, tune, names, captions, title, then again after the test; then a second trailer for a new crowd from the same clips (names and captions are already on). */
const HAND={start:[/queue|popcorn|street/i,38,52,60],street:[/./,84,110,118],scary:[/Pick (four|three)/,38,68,85],words:[/^Type/,45,78,0],poster:[/best picture|^Make it mad|freeze|poster say|lamp on/i,44,86,0],duel:[/name|sponge|wall/i,50,74,0],trailer:[/^Make them|^Give them|^Scare them|^Thrill|Doors|😂|😱|💛|🤩/,265,450,540],xscary:[/Pick four/,22,40,45],xtrailer:[/^Make|😂|😱/,170,290,300]};
/* one go of the two endless ones: until the third miss for a middling and a careful player */
const PACE={xbeat:{quick:70,careful:50},xduel:{quick:95,careful:80}};
const rec=k=>{const d=JSON.parse(fs.readFileSync(path.join(dir,k+'_help_'+V+'.json')));if(d.stop!=='done'&&!PACE[k])throw Error(k+' did not finish');return d;};
const wc=t=>t?t.trim().split(/\s+/).length:0,stem=t=>t.replace(/[\d.]+/g,'#');
const secs=(k,p)=>{const d=rec(k),q=P[p],seen={},h=HAND[k];let own=0,read=0,hand=0,last='';d.states.forEach((x,i)=>{const n=((d.states[i+1]||x).t-x.t),key=stem(x.job+'|'+x.sub);
  if(key!==last){read+=seen[key]?q.again:wc(x.job+' '+x.sub+' '+x.row.join(' '))/q.read;seen[key]=1;last=key;}
  if(h&&h[0].test(x.job)&&x.ring&&(x.clock||k==='words'||k==='duel'))hand+=n;else{own+=n;if(x.row.length)read+=q.click;}});
 if(PACE[k])return Math.min(own+read,PACE[k][p]+20);
 return own+read+(h?Math.max(hand,p==='quick'?h[1]:h[2]):0);};
const m=s=>(s/60).toFixed(1);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n);};
for(const p of['quick','careful']){const q=P[p],a=MAIN.map(k=>[k,secs(k,p)]),x=X.map(k=>[k,secs(k,p)]),sum=b=>b.reduce((n,z)=>n+z[1],0),story=sum(a),loss=q.losses*q.loss,warm=q.warm*60,end=q.end*60,room=3600-story-loss-warm-end,one=sum(x)+X.length*q.menu;
 console.log('\n'+p.toUpperCase()+'\n story '+m(story)+': '+a.map(z=>z[0]+' '+m(z[1])).join(', ')+'\n losses '+m(loss)+', warm-up '+q.warm+', end '+q.end+'\n room for More to try '+m(room)+'; one go of each holds '+m(one)+': '+x.map(z=>z[0]+' '+m(z[1])).join(', '));
 if(p==='quick'){ok('quick: story, warm-up and a few losses are 30 minutes or more ('+m(story+warm+loss)+')',story+warm+loss>=1800);
  const T=Object.fromEntries(x),A=Object.fromEntries(a),gold=3*T.xbeat+3*T.xdare+3*T.xscary+2*T.xduel+2*T.xtrailer+5*q.menu,re=A.street+A.dare+A.mine;
  console.log(' three stars in all five '+m(gold)+'; going back to beat a score in three parts of the story '+m(re));
  ok('quick: three stars in all five, and going back to three parts of the story, hold the rest of the hour',gold+re>=room);
  ok('quick: without the least favourite of the five it still holds',gold-3*T.xscary-q.menu+re+A.chop+A.scary+A.trailer>=room);
  ok('control: one go of each and nothing else runs out',one<room);}
 else ok('careful: story, losses, warm-up and end questions fit in 60 minutes',room>=0);}
console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0);
