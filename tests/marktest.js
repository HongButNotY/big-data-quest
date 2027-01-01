global.window=global;const D=require('path').join(__dirname,'..')+'/';
for(const f of ['scenarios_a','scenarios_b','topics'])require(D+'data/'+f+'.js');const M=require(D+'js/marker.js');
let bad=0,n=0,cross=0,crossMax=0,echo=0;const all=[];BQ.SCN.forEach(s=>s.parts.forEach(p=>all.push([s,p])));
for(const [s,p] of all){n++;const r=M.mark(p,p.ans,s.sc);if(r.score<p.m){bad++;console.log('MODEL',s.id+p.l,r.score+'/'+p.m,r.pts.filter(x=>x.f<1).map(x=>x.t+' ['+x.f+']').join(' ; '),r.notes.join('|').slice(0,140))}
 else if(r.notes.length)console.log('note',s.id+p.l,r.notes.join('|').slice(0,160));
 const e=M.mark(p,p.q+' '+s.sc,s.sc);if(e.score>0){echo++;console.log('ECHO',s.id+p.l,e.score)}}
const worst=[];
all.forEach(([s,p],i)=>{all.forEach(([s2,p2],j)=>{if(s2.t[0]===s.t[0])return;const r=M.mark(p,p2.ans,s.sc);cross+=r.score;crossMax+=p.m;if(r.score/p.m>=.99)worst.push(s.id+p.l+'<-'+s2.id+p2.l)})});
console.log('parts',n,'model not full',bad,'echo>0',echo,'wrong-topic answers average',(100*cross/crossMax).toFixed(1)+'%','full by accident',worst.length);
const cnt={};worst.forEach(w=>{const k=w.split('<-')[0];cnt[k]=(cnt[k]||0)+1});console.log(Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,25).map(x=>x.join(':')).join(' '));
