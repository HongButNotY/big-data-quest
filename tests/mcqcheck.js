const fs=require('fs');global.window=global;const D=require('path').join(__dirname,'..','data')+'/';
fs.readdirSync(D).filter(f=>/^mcq_/.test(f)).forEach(f=>require(D+f));
let N=0,LL=0,SS=0,seen={};
for(const t in BQ.MCQ){let L=0,S=0,g=0;BQ.MCQ[t].forEach((r,i)=>{N++;if(!Array.isArray(r)||r.length!==6||r[3].length!==3||new Set([r[2],...r[3]]).size!==4)console.log('BAD',t,i);
 if(seen[r[1]])console.log('DUP',t,i,r[1]);seen[r[1]]=1;const w=r[3].map(x=>x.length),c=r[2].length;if(c>Math.max(...w)){L++;if(c>Math.max(...w)*1.12&&c-Math.max(...w)>3){g++;if(process.argv[2])console.log(t+'.'+i,c,w.join('/'),r[2]);}}if(c<Math.min(...w))S++;});
 LL+=L;SS+=S;console.log('L'+t,BQ.MCQ[t].length,'longest',L,'giveaway',g,'shortest',S);}
console.log('TOTAL',N,'correct is longest',(100*LL/N).toFixed(0)+'%','shortest',(100*SS/N).toFixed(0)+'%');
