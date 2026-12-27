/* THE OPENING. How much does what she typed SOUND like a machine? Rules only. */
(function(g){
var NOISE=/\b(b+e+p+|b+o+p+|b+l+e+p+|b+[iu]*z+t*|b+z+|wh?irr+|click|clunk|ding|bing|ping|zz+t*|brr+|err+or|hmm+z)\b/i,
 TECH=/\b(comput\w*|calculat\w*|process\w*|machine|robot|system|error|data|loading|input|output|affirmative|negative|program\w*|battery|batteries|oil|electric\w*|power|charg\w*|bolts?|screws?|metal|wires?|cogs?|circuits?|does not compute)\b/i,
 FOOD=/\b(pizza|chips?|chicken|pasta|curry|burgers?|toast|sandwich\w*|spaghetti|lasagne|soup|potato\w*|stew|noodles|rice|beans|sausages?|fish|steak|salad|cheese|crisps|chocolate|turkey|dinner|cereal|egg|eggs|ham|nuggets|mcdonalds?|chinese|taco\w*|wrap|bread|cake)\b/i,
 HUMAN=/\b(i'?m|im|me|my|mum|mam|mammy|dad|daddy|lol|omg|hi|hiya|hello|hey|haha+\w*|help|please|sorry|idk|dunno|um+|uh+|er+|ok(ay)?|wise up|what|leave|love|like|think|eat|ate|had)\b/i;
var ASK=[{q:'If you are a machine, what is 7 times 8?',s:20},{q:'Is there a GIRL in there?',s:16},{q:'Then what did you have for your dinner?',s:16}];
function belief(i,text){var w=String(text||'').trim(),lo=w.toLowerCase(),d=0,say='',num=lo.match(/\d+/),q='"'+(w.length>22?w.slice(0,21)+'…':w)+'"';
 if(!w)return{d:-.3,say:'It has gone very quiet in there.',k:'quiet'};
 var noise=NOISE.test(lo),tech=TECH.test(lo),caps=w.length>2&&w===w.toUpperCase()&&/[A-Z]/.test(w),words=lo.split(/\s+/),rep=words.length>1&&words.some(function(z,n){return n&&z===words[n-1];}),food=FOOD.test(lo),human=HUMAN.test(lo);
 if(noise)d+=.2;if(tech)d+=.2;if(caps)d+=.12;if(rep)d+=.1;if(human&&!noise&&!tech)d-=.22;
 if(i===0){var six=/fifty[\s-]?six/.test(lo);if(num&&+num[0]===56||six){d+=.2;say=q+'. Correct! That was quick.';}
  else if(num){d-=.15;say=num[0]+'? A machine that cannot do sums?';}
  else if(d>0)say=q+'? It is thinking about it!';else{d-=.12;say=q+'? That is not even a number.';}}
 if(i===1){if(/^(yes|yeah|yep|aye|ye|yea|y)\b/.test(lo)&&!tech){d-=.35;say='It said YES!';}
  else if(/^(no|nope|nah|n)\b/.test(lo)&&!noise&&!tech&&!caps){d-=.12;say=q+'? That is just what a girl WOULD say.';}
  else if(d>0)say=q+'. No girl talks like that.';else{d-=.1;say=q+'? That sounded like a girl to me.';}}
 if(i===2){if(food&&!tech){d-=.3;say='Machines do not eat '+lo.match(FOOD)[0]+'!';}
  else if(/\b(nothing|none|no dinner|do not eat|don'?t eat|cannot eat|can'?t eat)\b/.test(lo)){d+=.25;say=q+'. Of course. It is a machine!';}
  else if(tech){d+=.15;say=q+' for its dinner! Ha!';}
  else if(d>0)say=q+'! It did not understand the question!';else{d-=.12;say=q+'? Funny thing for a machine to say.';}}
 d=Math.max(-.45,Math.min(.4,d));return{d:d,say:say,k:d>0?'machine':'person'};}
g.belief=belief;g.BELIEF_ASK=ASK;
})(typeof window==='undefined'?module.exports:window);
