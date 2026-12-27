/* node ks3-dt/tools/hour-kit/packet/minutes.js <level 0 records> <level 1 records> <level 2 records> [level 3 records: the six small games]
   The full hour for a careful and a quick pupil.
   MEASURED: seconds of play, from the walk records (a program playing by the help button; no child has played).
   JUDGED: warm-up questions, end questions, and BETWEEN (reading the menu and choosing). */
const fs=require('fs'),path=require('path'),dirs=process.argv.slice(2,6),BETWEEN={careful:15,quick:8},
 J={warm:{careful:4,quick:3},end:{careful:6,quick:4}},CORE=['start','run1','keep1','run2','goose','keep2'],X=['draw','goose','photo','door','up','puffin','ship','tangle','rope','swing'];
if(dirs.length<3){console.log('needs three record folders');process.exit(2);}
const rec=dirs.map(d=>fs.readdirSync(d).filter(f=>/\.json$/.test(f)&&!/losing/.test(f)).map(f=>({f,d:JSON.parse(fs.readFileSync(path.join(d,f)))})));
function secs(l,part,pace){const h=rec[l].filter(r=>new RegExp('^'+part+'_'+pace+'_').test(r.f)&&r.d.stop==='done');if(h.length!==1)throw Error(part+' '+pace+' level '+l+': '+h.length+' finished walks, wanted 1');return h[0].d.secs;}
const FOUR=['up','puffin','ship','tangle','rope','swing','goose','photo','door','draw'];let bad=0;const m=s=>(s/60).toFixed(1);
['careful','quick'].forEach(p=>{let core=0;const c=CORE.map(k=>{const s=secs(0,k,p);core+=s;return k+' '+m(s);});
 const lv=[0,1,2].map(l=>X.reduce((a,k)=>a+secs(l,'x-'+k,p)+BETWEEN[p],0)),fixed=J.warm[p]*60+core+J.end[p]*60,need=3600-fixed,four=dirs[3]?FOUR.reduce((a,k)=>a+secs(3,'x-'+k,p)+BETWEEN[p],0):0,all=lv[0]+lv[1]+lv[2]+four;
 console.log('\n'+p.toUpperCase()+'\n core (measured) '+m(core)+' min: '+c.join(', ')+'\n warm-up questions (judged) '+J.warm[p]+', end questions (judged) '+J.end[p]+
 '\n extras must fill '+m(need)+' min\n extras hold: first go of each '+m(lv[0])+', second level '+m(lv[1])+', third level '+m(lv[2])+', fourth level ('+FOUR.length+' games) '+m(four)+' = '+m(all)+' min, winning every one first time\n'+
 X.map(k=>'  '+k.padEnd(9)+[0,1,2].map(l=>String(Math.round(secs(l,'x-'+k,p))).padStart(4)+'s').join('')).join('\n'));
 const ok=all>=need;if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+p+': '+(ok?m(all-need)+' min of new play left over at the bell':'short by '+m(need-all)+' min'));});
/* control: with the first go only, a quick pupil must run out */
const q1=X.reduce((a,k)=>a+secs(0,'x-'+k,'quick')+BETWEEN.quick,0),n1=3600-J.warm.quick*60-J.end.quick*60-CORE.reduce((a,k)=>a+secs(0,k,'quick'),0);
if(q1>=n1){bad++;console.log('CONTROL DID NOT FAIL');}else console.log('\ncontrol: one go of each extra only, quick: runs out '+m(n1-q1)+' min early, as it should');
process.exit(bad?1:0);
