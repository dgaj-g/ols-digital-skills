// a true picture of every different help card. Runs inside game.html beside rec.js when CARDS=<folder> is set.
// For each new card the game is held still, the help is opened, the page takes the picture, then the game goes on.
(function(){
var seen={},busy=0,N=/\b(Bridie|Con|Orla|Dev|Marta|Seamus|Kit|Nuala|Tariq|Joan|Gerry)\b/g,live=LIVE,hd=hide;
LIVE=function(){return!busy&&live();};hide=function(){if(!busy)hd();};
setInterval(async function(){if(busy)return;var h=HELP&&HELP();if(!h||!h.t||h.t===WATCH)return;var k=h.t.replace(/\d+/g,'#').replace(N,'NAME');if(seen[k])return;
 var j=$('job'),job=j.style.display==='none'?'':j.innerText.replace(/\n/g,' / ');busy=1;show(1);var ok=0;
 try{await new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r);});});await window.__card(k,JSON.stringify({job:job,tip:$('tip').textContent,on:h.el?(h.el.textContent||h.el.placeholder||h.el.id):h.at?'a place on the picture':'',part:G.part}));ok=(j.style.display==='none'?'':j.innerText.replace(/\n/g,' / '))===job;}catch(e){}
 busy=0;hd();if(ok)seen[k]=1;},40);
})();
