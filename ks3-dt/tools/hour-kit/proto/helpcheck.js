// node helpcheck.js <record folder> [extras]   (extras = levels 1 to 3, which hold only the extra games)  — help and words, judged on every state the walks met. Controls must fail.
const fs=require('fs'),path=require('path');
let D=process.argv[2];if(!D){D=fs.mkdtempSync(path.join(require('os').tmpdir(),'pr-walks-'));console.log('walking every part first, into '+D);require('child_process').execFileSync('/bin/zsh',[path.join(__dirname,'recwalks.sh'),D],{stdio:'inherit',env:Object.assign({J:'5'},process.env)});}
const files=fs.readdirSync(D).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(D,f))));
const PARTS='start hunt cut post chase club x-lid x-cutting x-corridor x-tin x-flat x-plates x-bus x-bell x-hide x-knight x-flick'.split(' ');
const wc=s=>(String(s).match(/[A-Za-z0-9’']+/g)||[]).length;
const sents=s=>String(s).split(/(?<=[.!?])\s+/).filter(Boolean);
const BAN=/\b(tap|taps|tapped|trackpad|laptop|touch|swipe|awesome|color|center|gray|favorite|your teacher will|user need|leverage|utili[sz]e)\b/i;
const LAZY=/^(Click here( to go on)?|Click (this|the) button|Go on|Click to go on)\.?$/i;
function judge(r){const f=[];
 if(r.tip===null)f.push('no help');else if(!r.tip.trim())f.push('empty help');else{
  if(r.tip.trim()===r.job.trim()||r.tip.trim()===r.sub.trim())f.push('help only repeats the job line');
  if(LAZY.test(r.tip.trim()))f.push('help says nothing useful: '+r.tip);
  if(wc(r.tip)>22)f.push('help too long ('+wc(r.tip)+'): '+r.tip);}
 if(!r.job)f.push('no job line');
 if(r.row.length&&!r.kind&&!r.live&&!/Which file can still be changed\?/.test(r.tip||''))f.push('buttons waiting but no button ringed: '+r.row.join(' | '));
 if(r.row.length&&!r.live)[...String(r.tip||'').matchAll(/click "([^"]+)"/gi)].forEach(m=>{if(!r.row.includes(m[1]))f.push('help names a button that is not there: '+m[1]);});
 if(wc(r.job+' '+r.sub)>25)f.push('over 25 words: '+r.job+' / '+r.sub);
 words(r.job,f,'job');words(r.sub,f,'job');words(r.tip||'',f,'help');r.row.forEach(b=>words(b,f,'button'));
 return f.concat(r.bad||[]);}
function words(s,f,w){if(!s)return;sents(s).forEach(q=>{if(wc(q)>14)f.push(w+' sentence over 14 words: '+q);});
 if(BAN.test(s))f.push(w+' uses a banned word: '+s);if(/[’‘“”]/.test(s))f.push(w+' curly mark: '+s);if(/  /.test(s))f.push(w+' double space: '+s);if(/undefined|NaN|\[object|null/.test(s))f.push(w+' broken text: '+s);}
let fails=0;const gate=(n,bad,ctl,msg)=>{const ok=!bad.length&&ctl;if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+n+' '+msg+(ctl?'':' [CONTROL DID NOT FAIL]'));bad.slice(0,+process.env.MAX||60).forEach(b=>console.log('   - '+b.slice(0,230)));};
const good={job:'Hide before she looks.',sub:'',tip:'Press the down arrow to duck.',kind:'at',row:[],bad:[]},V=o=>judge(Object.assign({},good,o)).length>0;
const uniq={};let n=0;files.forEach(d=>d.states.forEach(r=>{n++;judge(r).forEach(m=>{const k=r.part+' ['+r.job.slice(0,46)+'] '+m;(uniq[k]=uniq[k]||new Set()).add(d.name);});}));
gate('H1',Object.keys(uniq).sort().map(k=>k+'  <'+uniq[k].size+'>'),!V({})&&[V({tip:null}),V({tip:''}),V({tip:good.job}),V({tip:'Click here to go on.'}),V({job:''}),V({row:['Go'],kind:''}),V({tip:'Tap the door.'}),V({job:'One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen.'}),V({bad:['x']}),V({tip:'Go undefined.'}),V({row:['Phew!'],tip:'Click "Carry on".'})].every(Boolean),n+' states: help, job line and words');
const have=files.map(d=>d.name),need=[];PARTS.forEach(p=>['careful 1366x379','quick 1366x520','careful 1366x379 losing'].forEach(k=>need.push(p+' '+k)));
const miss=h=>need.filter(k=>!h.some(x=>x.trim()===k));if(process.argv[3]==='extras')console.log('SKIP H2: a folder with only the extra games in it');else gate('H2',miss(have),miss(have.slice(1)).length>0,'every part walked three ways');
const h3=F=>F.filter(d=>d.err.length||(d.errs||[]).length).map(d=>d.name+': '+d.err.concat(d.errs).join(' / '));gate('H3',h3(files),h3([{name:'z',err:['x'],errs:[]}]).length>0,'no page errors');
const h4=F=>F.filter(d=>d.stop!=='done'&&!/losing/.test(d.name)).map(d=>d.name+' stopped: '+d.stop);gate('H4',h4(files),h4([{name:'z careful',stop:'cap'}]).length>0,'every winning walk reached the end');
const dr={};files.forEach(d=>Object.entries(d.drawn).forEach(([k,p])=>{dr[k]=p;}));const db=[];const chk=(k,p,o)=>{const s=k.slice(k.indexOf('|')+1),f=[];words(s,f,'picture');f.forEach(m=>o.push(p+' '+m));};Object.entries(dr).forEach(([k,p])=>chk(k,p,db));
const c=[];chk('tx|Touch here','z',c);gate('H5',[...new Set(db)],c.length>0,Object.keys(dr).length+' pieces of writing on the pictures');
console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
