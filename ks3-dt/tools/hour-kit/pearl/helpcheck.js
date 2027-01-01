// node helpcheck.js <record folder> [extras]   (extras = levels 1 to 3, which hold only the extra games)  — help and words, judged on every state the walks met. Controls must fail.
const fs=require('fs'),path=require('path');
let D=process.argv[2];if(!D){D=fs.mkdtempSync(path.join(require('os').tmpdir(),'pearl-walks-'));console.log('walking every part first, into '+D);require('child_process').execFileSync('/bin/zsh',[path.join(__dirname,'recwalks.sh'),D],{stdio:'inherit',env:Object.assign({J:'5'},process.env)});}
const files=fs.readdirSync(D).filter(f=>f.endsWith('.json')).map(f=>{const d=JSON.parse(fs.readFileSync(path.join(D,f)));d.name=d.part+' '+d.mode+' '+d.size;d.states.forEach(s=>s.helpBtn=s.btn);return d;});
const PARTS='start street chop dare scary beat words mine poster duel trailer xscary xdare xtrailer xbeat xduel'.split(' '),EXTRA=/^x/;
const wc=s=>(String(s).match(/[A-Za-z0-9’']+/g)||[]).length;
const sents=s=>String(s).split(/(?<=[.!?])\s+/).filter(Boolean);
const BAN=/\b(tap|taps|tapped|trackpad|laptop|touch|swipe|awesome|color|center|gray|favorite|your teacher will|user need|leverage|utili[sz]e)\b/i;
const LAZY=/^(Click here( to go on)?|Click (this|the) button|Go on|Click to go on)\.?$/i;
/* with these lines there is nothing to click: they name a key, a wait, or what to look for */
const WAITS=/^(Not yet|Wait|Watch|Nothing to|Get ready|Good\.|You need|This one is new|All four|Remember|More|People are|Hold|Press|He is talking|You have held|It is too busy|Now |Let go|Keep holding|Read your)/;
function judge(r){const f=[];
 if(r.tip===null){const loading=/^Loading /.test(r.job)&&!r.row.length&&!r.snap&&!r.clock;/* the moment before a part appears: nothing to click, no clock *//* between two steps, with nothing to click and no clock, the help button says "Nothing to click yet. Just watch." (frame.js, show) */const between=!r.row.length&&!r.snap&&!r.clock&&r.helpBtn;if(!loading&&!between&&!/^It is (eight|ten) o.clock/.test(r.job))f.push('no help');/* that line stands for a 1.3 second title card, with nothing to click; the help is back with the first clip */}else if(!r.tip.trim())f.push('empty help');else{
  if(r.tip.trim()===r.job.trim()||r.tip.trim()===r.sub.trim())f.push('help only repeats the job line');
  if(LAZY.test(r.tip.trim()))f.push('help says nothing useful: '+r.tip);
  if(wc(r.tip)>22)f.push('help too long ('+wc(r.tip)+'): '+r.tip);}
 if(!r.helpBtn&&(r.row.length||r.snap))f.push('no help button on the screen');
 if(!r.job&&(r.row.length||r.snap||r.clock))f.push('no job line');
 if((r.row.length||r.snap)&&!r.ring&&!WAITS.test(r.tip||''))f.push('something to click but nothing ringed: '+(r.row.join(' | ')||'Take picture')+' / '+r.tip);
 if(r.row.length)[...String(r.tip||'').matchAll(/click "([^"]+)"/gi)].forEach(m=>{if(!r.row.includes(m[1]))f.push('help names a button that is not there: '+m[1]);});
 if(wc(r.job+' '+r.sub)>25)f.push('over 25 words: '+r.job+' / '+r.sub);
 words(r.job,f,'job');words(r.sub,f,'job');words(r.tip||'',f,'help');r.row.forEach(b=>words(b,f,'button'));
 return f.concat(r.bad||[]);}
function words(s,f,w){if(!s)return;sents(s).forEach(q=>{if(wc(q)>14)f.push(w+' sentence over 14 words: '+q);});
 if(BAN.test(s))f.push(w+' uses a banned word: '+s);if(/  /.test(s))f.push(w+' double space: '+s);if(/undefined|NaN|\[object|null/.test(s))f.push(w+' broken text: '+s);}
let fails=0;const gate=(n,bad,ctl,msg)=>{const ok=!bad.length&&ctl;if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+n+' '+msg+(ctl?'':' [CONTROL DID NOT FAIL]'));bad.slice(0,+process.env.MAX||60).forEach(b=>console.log('   - '+b.slice(0,230)));};
const good={job:'Hide before she looks.',sub:'',tip:'Press the down arrow to duck.',ring:true,helpBtn:true,row:[],bad:[]},V=o=>judge(Object.assign({},good,o)).length>0;
const uniq={};let n=0;/* the ring is redrawn as it moves: one single look without it, between two looks with it, is not a fault */
const blip=S=>S.map((r,i)=>!r.ring&&S[i-1]&&S[i+1]&&S[i-1].ring&&S[i+1].ring&&(S[i-1].job===r.job||S[i-1].tip===r.tip)&&S[i+1].job===r.job?Object.assign({},r,{ring:true}):!r.ring&&S.slice(Math.max(0,i-40),i).some(x=>x.job!==r.job&&x.t>r.t-1.5)&&S.slice(Math.max(0,i-40),i).some(x=>x.job!==r.job&&x.tip===r.tip)?Object.assign({},r,{ring:true}):r);/* and for a second and a half after the job line changes, the old help may still be up */
if(blip([good,{job:good.job},{job:good.job},good]).filter(r=>!r.ring).length!==2){console.log('CONTROL: two looks without a ring must still count');process.exit(1);}
files.forEach(d=>blip(d.states).forEach(r=>{n++;judge(r).forEach(m=>{const k=(r.part||d.part)+' ['+r.job.slice(0,46)+'] '+m;(uniq[k]=uniq[k]||new Set()).add(d.name);});}));
gate('H1',Object.keys(uniq).sort().map(k=>k+'  <'+uniq[k].size+'>'),!V({})&&!V({tip:null})&&[V({tip:null,row:['Go']}),V({tip:null,clock:20}),V({tip:null,helpBtn:false}),V({tip:''}),V({tip:good.job}),V({tip:'Click here to go on.'}),V({job:'',row:['Go']}),V({row:['Go'],ring:false,tip:'Click "Go" to open the doors.'}),V({row:['Go'],helpBtn:false}),V({tip:'Tap the door.'}),V({job:'One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen.'}),V({bad:['x']}),V({tip:'Go undefined.'}),V({row:['Phew!'],tip:'Click "Carry on".'})].every(Boolean),n+' states: help, job line and words');
const have=files.map(d=>d.name),need=[];PARTS.forEach(p=>EXTRA.test(p)?['help 1366x379']:['help 1366x379','help 1366x520','lose 1366x379'].forEach(k=>need.push(p+' '+k)));
const miss=h=>need.filter(k=>!h.some(x=>x.trim()===k));if(process.argv[3]==='extras')console.log('SKIP H2: a folder with only the extra games in it');else gate('H2',miss(have),miss(have.slice(1)).length>0,'every part walked by the help button at two sizes, and every part of the story lost first');
const h3=F=>F.filter(d=>d.errs.length).map(d=>d.name+': '+d.errs.join(' / '));gate('H3',h3(files),h3([{name:'z',errs:['x']}]).length>0,'no page errors');
/* the two endless extras are cut off by the clock of this walk, not by a fault */const h4=F=>F.filter(d=>(d.stop!=='done'&&!(/^(xbeat|xduel)$/.test(d.part)&&d.stop==='TIME'))||(d.mode==='lose'&&!d.lost)).map(d=>d.name+' stopped: '+d.stop+', lost '+d.lost);gate('H4',h4(files),h4([{name:'z',stop:'TIME'}]).length>0,'every walk reached the end, and every losing walk really lost');
console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
