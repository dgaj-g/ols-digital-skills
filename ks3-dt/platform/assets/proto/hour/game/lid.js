/* THE OPENING: a tug of war with the lid. Rules only. The lid rises all the time; an answer that sounds like a machine pushes it down.
   Every NEW trick in an answer wins over one more person. An answer used before does nothing. */
(function(g){
var KIND={noise:'a machine noise',sum:'a right sum',part:'a machine word',loud:'SHOUTING',twice:'saying it twice',cold:'no feelings',num:'a number'};
var HINT={noise:['Machines make noises. Type a noise.','whirr clunk'],sum:['Do the sum she asked for.',null],part:['What is a machine made of? Type one thing.','metal'],loud:['Use BIG letters. Machines are loud.','HELLO HUMAN'],twice:['Type the same word two times. Machines get stuck.','stuck stuck'],cold:['Machines never eat, sleep or feel. Tell them so.','i do not sleep'],num:['Machines love numbers. Type any number.','code 402']};
var ASK=[['P','If you are a machine, what is 7 times 8?',56],['P','Is there a GIRL in there?'],[0,'What did you have for your dinner?'],[4,'What is 100 take away 1?',99],[1,'Do you like my new hat?'],[8,'What is your name?'],[3,'What is 12 add 12?',24],[6,'Are you happy in there?'],['P','Then why did you just SNEEZE?'],[0,'What is 5 times 9?',45]];
var NOISE=/\b(b+e+p+|b+o+p+|b+l+[eo]+p+|b+[iu]*z+t*|b+z+|wh?irr*|vr+o*m*|hum+|click|clunk|clank|ding|dong|bing|ping|zz+t*|zap|tick|tock|brr+|bee+|boop|hmm+z)\b/i,
 PART=/\b(comput\w*|calculat\w*|process\w*|machines?|robots?|systems?|errors?|data|loading|input|output|affirmative|negative|program\w*|batter\w*|oil|electric\w*|power|plug\w*|charg\w*|bolts?|screws?|metal|steel|wires?|cogs?|gears?|circuits?|chips?|motors?|engine|reboot\w*|update|upgrade|human)\b/i,
 COLD=/\b(nothing|none|never|no (dinner|food|feelings?|name|mouth|nose|heart|eyes)|(do|does|can|cannot|could) ?(not|n'?t)? (eat|sleep|feel|sneeze|like|compute|have)|(don'?t|can'?t|cannot|cant|dont) (eat|sleep|feel|sneeze|like|have|do)|not (happy|sad|alive|human|a girl))\b/i,
 GIRL=/\b(i'?m|im|me|my|mum|mam|mammy|dad|daddy|lol|omg|hi|hiya|hey|haha+\w*|please|sorry|idk|dunno|um+|er+m?|yes|yeah|yep|aye|love|ate|had|pizza|chicken|pasta|curry|burger|toast|soup|stew|chocolate|help)\b/i;
function kinds(q,text){var w=String(text||'').trim(),lo=w.toLowerCase(),k=[],n=(lo.match(/\d+/g)||[]).map(Number),ws=lo.split(/[\s,.!?-]+/).filter(Boolean);
 if(NOISE.test(lo))k.push('noise');if(q[2]&&(n.indexOf(q[2])>=0||q[2]===56&&/fifty[\s-]?six/.test(lo)))k.push('sum');else if(n.length&&!q[2])k.push('num');if(PART.test(lo))k.push('part');if(w.replace(/[^A-Za-z]/g,'').length>2&&w===w.toUpperCase())k.push('loud');if(ws.some(function(z,i){return i&&z===ws[i-1]&&z.length>1;}))k.push('twice');if(COLD.test(lo))k.push('cold');return k;}
function Lid(o){o=o||{};var L={t:0,T:o.T||45,up:o.up||.3,q:o.q||0,used:{},done:{},won:[],ans:[],ev:[],over:null,quiet:0};
 L.ask=function(){return ASK[L.q%ASK.length];};
 L.left=function(){return Math.max(0,L.T-L.t);};
 L.say=function(text){if(L.over)return null;var w=String(text||'').trim();if(!w)return null;var q=L.ask(),key=w.toLowerCase().replace(/[^a-z0-9]/g,''),k=kinds(q,w),fresh=k.filter(function(z){return!L.done[z];}),wrong=q[2]&&/\d/.test(w)&&k.indexOf('sum')<0,r={k:k,fresh:fresh,text:w,q:q};L.quiet=0;
  if(L.used[key])r.res='again',r.d=0;
  else if(!k.length||wrong&&!fresh.length)r.res=wrong?'wrong':'girl',r.d=GIRL.test(w)||wrong?.14:.07;
  else{r.res=fresh.length?'new':'same';r.d=fresh.length?-(.2+.07*(fresh.length-1)):-.11;}
  L.used[key]=1;L.ans.push(w);fresh.forEach(function(z){L.done[z]=1;L.won.push(z);});L.up=Math.max(0,Math.min(1,L.up+r.d));L.q++;L.ev.push(['said',r]);if(L.up>=1){L.over='off';L.ev.push(['off']);}return r;};
 L.step=function(dt){if(L.over)return;L.t+=dt;L.quiet+=dt;L.up+=dt*((g.R0||.022)+.01*L.t/L.T)*(1-.3*Math.min(2,o.ease||0))*(1+.22*(o.hard||0));if(L.quiet>13){L.quiet=0;L.q++;L.ev.push(['next']);}if(L.up>=1){L.up=1;L.over='off';L.ev.push(['off']);}else if(L.t>=L.T){L.over='won';L.ev.push(['won']);}};
 L.hint=function(){if(L.won.length>6)return{k:'',t:'You know all seven tricks. Type a new machine noise, then click "Say it". Keep going until the time runs out.',ex:['clank clank','whirr whirr','beep boop beep','click tick click'][L.ans.length%4]+' '+L.ans.length};var q=L.ask(),h=q[2]&&!L.done.sum?'sum':['noise','part','twice','loud','cold','num'].filter(function(z){return!L.done[z]&&!(z==='num'&&q[2]);})[0];return h?{k:h,t:HINT[h][0],ex:HINT[h][1]||String(q[2])}:{k:'',t:'They have heard all your tricks. Mix two of them.',ex:['clank clank 7','BUZZ 900','whirr metal','ding dong oil','LOUD COG','tick tick 12'][L.q%6]};};
 return L;}
Lid.KIND=KIND;Lid.ASK=ASK;Lid.kinds=kinds;g.Lid=Lid;
})(typeof window==='undefined'?module.exports:window);
