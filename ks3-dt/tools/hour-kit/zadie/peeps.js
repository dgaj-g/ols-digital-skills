// takes the Open Peeps drawings apart: bodies with one chosen head and no face, and every face on its own, all at one scale
const fs=require('fs'),P=require('puppeteer');const A=__dirname+'/../art/';
const rd=k=>fs.readFileSync(A+'peeps/'+k+'.svg','utf8');
const grp=(s,id)=>{const i=s.search(new RegExp('<g id="'+id));if(i<0)return'';let d=0;const r=/<g\b[^>]*?(\/)?>|<\/g>/g;r.lastIndex=i;let m;while(m=r.exec(s)){if(m[0]==='</g>')d--;else if(!m[1])d++;if(!d)return s.slice(i,r.lastIndex)}};
const FS={smile:82,big:70,lol:3,gap:108,calm:100,explain:92,fear:21,shock:36,awe:23,eat:25,grin:31,love:66,monster:30,tired:18,angry:19};
const K={3:.5393,21:.8896,36:.8896,23:.8896,25:.8896,31:.8896,30:.8896,18:.8896,19:.8896,108:1.0558,100:1.0558};
(async()=>{const b=await P.launch({headless:'shell'}),p=await b.newPage();const out={faces:{},poses:{}};
const afro=grp(rd(90),'head/Long-Afro').replace(/ id="[^"]*"/g,'');
// faces: in units of a standing head
for(const n in FS){const s=rd(FS[n]),f=grp(s,'face/').replace(/ id="[^"]*"/g,'');const k=1/(K[FS[n]]||1);
 out.faces[n]=f.replace(/^<g[^>]*>/,'<g fill="#000">').replace(/\n\s*/g,' ').replace(/(\d+\.\d\d)\d+/g,'$1');out.faces[n]=`<g transform="translate(37.76 44.08) scale(${k.toFixed(4)})">${out.faces[n]}</g>`}
for(const [n,k] of Object.entries({walk:88,sit:97,point:72,arms:92,cross:70,floor:98})){let s=rd(k);const h=grp(s,'Head'),hk=/sitting/.test(s)?1.0558:1;const tr=h.match(/^<g[^>]*transform="([^"]+)"/)[1];
 s=s.replace(h,`<g transform="${tr} scale(${hk})">${afro}</g>`);const vb=s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
 const pad=60;s=s.replace(/viewBox="[^"]+"/,`viewBox="${-pad} ${-pad} ${vb[2]+2*pad} ${vb[3]+2*pad}"`).replace(/width="[^"]*px"/,`width="${vb[2]+2*pad}"`).replace(/height="[^"]*px"/,`height="${vb[3]+2*pad}"`);
 await p.setViewport({width:vb[2]+2*pad|0,height:vb[3]+2*pad|0,deviceScaleFactor:+process.env.X||1});await p.setContent('<body style="margin:0;background:#0f0">'+s.replace(/<\?xml.*?\?>/,'')+'</body>');
 const o=await p.evaluate(()=>{const g=[...document.querySelectorAll('g[transform]')].find(x=>/scale/.test(x.getAttribute('transform')));const m=g.getScreenCTM();return[m.e,m.f,m.a]});
 out.poses[n]={w:vb[2]+2*pad|0,h:vb[3]+2*pad|0,hx:+o[0].toFixed(1),hy:+o[1].toFixed(1),hk:+o[2].toFixed(3)};await p.screenshot({path:A+'work/'+n+(process.env.X?'@':'')+'.png'})}
fs.writeFileSync(A+'work/peeps.json',JSON.stringify(out));console.log(JSON.stringify(out.poses),JSON.stringify(out.faces).length);await b.close()})()
