/* own.js: runs one game of the More to try kind. o: {G, draw(live), ev(e), down(p), up(p), key(code), move(), at(m), row, wide} */
async function owngame(o){var G=o.G;S.fx=[];$('row').innerHTML='';$('job').style.maxWidth=(o.wide||360)+'px';job(o.job[0],o.job[1]);scene('own');
 S.own={G:G,frame:function(live){if(live){if(window.PILOT&&o.pilot)o.pilot(G);for(var d=S.dt;d>0&&!G.over;d-=.03)G.step(Math.min(.03,d));var e;while((e=G.ev.shift()))o.ev(e);if(G.over){if(!G.lin)G.lin=o.linger||.01;else if((G.lin-=S.dt)<=0){var c=C;C={};c.end();}}}o.draw(live);}};
 if(o.row)$('row').append(o.row);help(function(){return G.over?{box:[10,8,o.wide||360,50],r:0,t:'This go is over. Wait for your score.'}:o.at(G.move());});
 await new Promise(function(r){C={live:1,own:1,down:o.down||function(){},key:o.key,end:r};});C=null;off();$('job').style.maxWidth='';S.own=null;return G;}
addEventListener('keydown',function(e){if(!(C&&C.live&&C.own)||e.target.tagName==='INPUT')return;if(/^Arrow|Space/.test(e.code))e.preventDefault();if(!e.repeat&&C.key)C.key(e.code);KEY[e.code]=1;});
addEventListener('mouseup',function(e){if(C&&C.live&&C.own&&S.own&&S.own.G.up)S.own.G.up();});
function board9(a,w,s,c,z){seen9([a,4,w,48,7]);pp([a,6,a+w,6,a+w,50,a,50],c==='red'?'#ffe3e3':'#fff',4);tx(s,a+w/2,36,z||19,c==='red'?'#c92a2a':'#1b2a41');}
