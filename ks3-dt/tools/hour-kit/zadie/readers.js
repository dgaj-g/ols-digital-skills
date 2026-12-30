// the three bus passengers: Open Peeps busts with the face taken out, so the game can give them any of Zadie's faces
const fs=require('fs'),P=require('puppeteer');const A=__dirname+'/../art/';
const grp=(s,id)=>{const i=s.search(new RegExp('<g id="'+id));if(i<0)return'';let d=0;const r=/<g\b[^>]*?(\/)?>|<\/g>/g;r.lastIndex=i;let m;while(m=r.exec(s)){if(m[0]==='</g>')d--;else if(!m[1])d++;if(!d)return s.slice(i,r.lastIndex)}};
(async()=>{const b=await P.launch({headless:'shell'}),p=await b.newPage();await p.setViewport({width:240,height:324,deviceScaleFactor:4});
for(const [n,k] of [['r1',46],['r2',21],['r3',31]]){let s=fs.readFileSync(A+'peeps/'+k+'.svg','utf8');s=s.replace(grp(s,'face/'),'').replace(/<\?xml.*?\?>/,'');await p.setContent('<body style="margin:0;background:#0f0">'+s+'</body>');await p.screenshot({path:A+'work/'+n+'@.png'})}await b.close()})()
