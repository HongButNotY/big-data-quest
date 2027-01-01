const fs=require('fs'),vm=require('vm');const D=require('path').join(__dirname,'..')+'/';
const store={};const ctx={console,window:{},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},document:{getElementById:()=>null},setTimeout,Math,Date,JSON,process};ctx.window=ctx;vm.createContext(ctx);
let src='';for(const f of ['topics','cards','mcq_02_03','mcq_04','mcq_05','mcq_06_09','mcq_10','mcq_11_13','scenarios_a','scenarios_b'])src+=fs.readFileSync(D+'data/'+f+'.js','utf8')+'\n';src+=fs.readFileSync(D+'js/core.js','utf8').replace('"use strict";','');
src+=`;function show(exam,mins,full){S.exam=exam;S.mins=mins;S.start=today();const p=buildPlan();const all=p.flatMap(d=>d.t.map(t=>t.x)).join('|');const miss=TID.filter(t=>!all.includes('L'+t+' '));console.log('== exam',exam,mins,'min; days',p.length,'; minutes',p.map(d=>d.m+(d.over?'!':'')).join(' '),'; topics missing:',miss.join(',')||'none','; mocks',p.flatMap(d=>d.t).filter(t=>t.x.startsWith('Mock')).length);if(full)p.forEach(d=>console.log(d.d,d.k,d.m,d.t.map(t=>(t.opt?'(opt) ':'')+t.x+' '+t.m).join(' | ')))}
show('2027-01-04',120,1);show('2027-01-01',120);show('2027-01-02',120);show('2027-01-04',60);show('2027-01-08',120);show('2027-01-13',120,1);show('2027-01-22',120);show('2027-01-22',300);
let bad=0;const must=(n,c)=>{if(!c){bad++;console.log('FAIL '+n)}};
must('reset gives a start date',clean(null).start===today());must('odd backup gives a start date',clean({start:'x'}).start===today());
S=clean(null);S.exam='9999-01-01';must('far date is capped',buildPlan().length===150);
S=clean(null);S.start=iso(Date.now()-2*DAY);S.exam=iso(Date.now()+8*DAY);let P=buildPlan();must('missed work is carried over',missed(P).some(t=>t.id==='l4'));
S.dump[4]=[80,1];for(let i=0;i<8;i++)S.q['4.'+i]={};S.scn.s4a=[{s:5,p:{}}];must('saved work ticks itself',!missed(P).some(t=>/^[lqs]4$/.test(t.id)));
S.tick.l4=0;must('untick wins',missed(P).some(t=>t.id==='l4'));S.scn.s4a=[{s:0,p:{},mock:1}];must('a mock does not tick a topic task',missed(P).some(t=>t.id==='s4'));
S.exam=iso(Date.now()+15*DAY);must('ticks survive a new exam date',buildPlan().flatMap(d=>d.t).some(t=>t.id==='q4'&&done(t)));
S=clean(null);for(const n of [2,4,8,13,22])for(const m of [60,120,300]){S.exam=iso(Date.now()+n*DAY);S.mins=m;const p=buildPlan(),ids=p.flatMap(d=>d.t.map(t=>t.id));must('ids unique '+n+'/'+m,new Set(ids).size===ids.length);must('all topics '+n+'/'+m,TID.every(x=>ids.includes('l'+x)));must('plan length '+n,p.length===n)}
S=clean(null);console.log(bad?bad+' planner checks FAILED':'planner checks passed');if(bad)process.exitCode=1;
const c={};for(let i=0;i<300;i++)smartPick(10).forEach(id=>{const t=id.split('.')[0];c[t]=(c[t]||0)+1});console.log('smart practice share %',JSON.stringify(Object.fromEntries(Object.entries(c).map(([k,v])=>[k,+(v/30).toFixed(1)]))));`;
vm.runInContext(src,ctx);
