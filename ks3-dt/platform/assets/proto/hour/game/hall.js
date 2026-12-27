/* three more games in the box, all new people every time. Rules and set-up only: hide.js runs them, view draws them.
   hide: last 75 seconds. holes: cut your own, test, change one, test again. junk: Gerry will not stop shopping. */
(function(g){
var ALL=[0,1,2,3,4,5,7,8,9],LAST=75;
function mix(a,R){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
/* n people, nobody back again within five */
function people(n,R){var o=[];while(o.length<n){var m=mix(ALL,R).filter(function(i){return o.slice(-5).indexOf(i)<0;});o=o.concat(m);}return o.slice(0,n);}
function bag(l,R){var o=[];while(o.length<14)o=o.concat(mix(l,R));return o;}
g.HALL={LAST:LAST,people:people,
 hide:function(lv,R){R=R||Math.random;return{who:people(34,R),tricks:bag([['torch','needle','ear','biscuit'],['torch','needle','ear','biscuit','pepper'],['torch','torch','needle','ear','biscuit','pepper','talk']][Math.min(2,lv)],R),first:2,every:[1.7,1.4,1.3][Math.min(2,lv)],pat:[17,15.5,14][Math.min(2,lv)],two:lv>1,nokit:1,T:LAST,lose:3,turns:[2,5,8,11,14,17,20],tips:2,pair:1,slide:1,hotmax:1};},
 /* which: 0 first test, 1 second test. Kit comes to both */
 holes:function(which,lv,R,seen){R=R||Math.random;var w=mix(ALL,R);if(which&&seen)w=w.filter(function(i){return seen.indexOf(i)<0;}).concat(w.filter(function(i){return seen.indexOf(i)>=0;}));
  return{who:w.slice(0,6),tricks:bag(['torch','needle','ear','torch'].concat(lv?['biscuit','pepper']:[]),R),first:3,every:[2.4,1.8,1.5][Math.min(2,lv)],pat:[15,13,12][Math.min(2,lv)],lose:3};},
 junk:function(lv,R){R=R||Math.random;var j=[],k=mix(['horse','disco','tuba','bath'],R);for(var i=0;i<26;i++)j.push((lv?i%3<2:i%2===0)&&i<20?k[(lv?i:i/2|0)%4]:'');j[3]='step';
  return{who:people(26,R),tricks:bag(['needle','torch','ear'].concat(lv>1?['biscuit']:[]),R),first:3,every:[3,3,2.6][Math.min(2,lv)],pat:[14,14.5,14.5][Math.min(2,lv)],junk:j,nokit:1,T:LAST,lose:3};}};
})(typeof window!=='undefined'?window:globalThis);
