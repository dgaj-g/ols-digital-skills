// a true picture of every different help card. Runs inside game.html beside rec.js when CARDS=<folder> is set.
// For each new card the picture is held still (walk_game.js wraps requestAnimationFrame), the help is opened, the page takes the shot, then the game goes on.
(function(){
var seen={},busy=0,$=function(i){return document.getElementById(i);},N=/"[^"]*"/g;
function jb(){var j=$('job');return j.style.display==='none'?'':j.innerText.replace(/\n/g,' / ');}
setInterval(async function(){if(busy||$('tip').style.display==='block')return;var p=window.J2&&J2.probe();if(!p||!p.h||!p.h.t)return;var h=p.h,k=h.t.replace(/\d+/g,'#').replace(N,'"WORD"');if(seen[k])return;
 var job=jb();busy=1;window.__frozen=1;p.show();var ok=0;
 try{await window.__card(k,JSON.stringify({job:job,tip:$('tip').textContent,on:h.el?(h.el.textContent||h.el.placeholder||h.el.id):h.at||h.box?'a place on the picture':''}));ok=jb()===job;}catch(e){}
 window.__frozen=0;p.hide();busy=0;if(ok)seen[k]=1;},40);
})();
