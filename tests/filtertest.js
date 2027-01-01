/* Topic filter: every question mode must use only the picked topics, and all topics when none is picked. */
const fs = require('fs'), vm = require('vm'), D = require('path').join(__dirname, '..') + '/';
let bad = 0, n = 0; const must = (t, c) => { n++; if (!c) { bad++; console.log('FAIL ' + t); } };
const el = {}, ss = {}, c = { console, Math, Date, JSON, setTimeout: () => 0, clearTimeout() { }, setInterval: () => 0, clearInterval() { }, scrollY: 0, scrollTo() { }, addEventListener() { },
 document: { getElementById: i => el[i] || (el[i] = { style: {}, focus() { }, classList: { add() { }, remove() { } } }), querySelector: () => null, querySelectorAll: () => [], addEventListener() { } },
 location: { protocol: 'http:', hostname: 'localhost' }, localStorage: { getItem: () => null, setItem() { }, removeItem() { } }, sessionStorage: { getItem: k => ss[k] || null, setItem: (k, v) => ss[k] = v } };
c.window = c; vm.createContext(c);
const data = fs.readdirSync(D + 'data').sort((a, b) => (b === 'topics.js') - (a === 'topics.js')).map(f => fs.readFileSync(D + 'data/' + f, 'utf8')).join('\n');
const js = ['core', 'quiz', 'scenario', 'drills'].map(f => fs.readFileSync(D + 'js/' + f + '.js', 'utf8').replace('"use strict";', '')).join('\n');
vm.runInContext(data + "\nconst SND=new Proxy({},{get:()=>()=>{}}),AI={C:{}};let VIEW=['scn',''];let WENT='';function go(v){WENT=v}\n" + js + '\nfunction ev(s){return eval(s)}', c);
const ev = s => c.ev(s), html = () => el.app.innerHTML, shown = () => [...html().matchAll(/data-v="q:(\w+)"/g)].map(m => m[1]).sort().join();
const set = l => { ev('ACT.tf(0)'); l.forEach(t => ev(`ACT.tf('${t}')`)); };
const all = ev('TID.slice()'), sets = [[], ...all.map(t => [t]), [4, 5], [2, 10], [3, 7, 9], all.slice()];
ev("Object.keys(MCQ).forEach((id,i)=>{if(i%2)S.q[id]={r:0,n:1,k:0,w:1,at:1}})");
for (const l of sets) {
 set(l); const ok = t => !l.length || l.includes(t), nm = l.length ? 'L' + l.join('+L') : 'all topics';
 const mc = ev('Object.values(MCQ).map(q=>q.t)').filter(ok).length, want = ev('BQ.SCN.map(s=>[s.id,s.t])').filter(s => s[1].some(ok)).map(s => s[0]).sort().join();
 ev("VIEWS.scn('')"); must('scenario list, ' + nm, shown() === want); must('every scenario once, ' + nm, new Set(shown().split(',')).size === shown().split(',').length);
 must('buttons show the choice, ' + nm, (html().match(/aria-pressed="true"/g) || []).length === (l.length ? l.filter(t => html().includes(`data-a="tf" data-v="${t}"`)).length : 1));
 for (const [m, size] of [['smart', 10], ['marathon', 40], ['battle', 25], ['fixmist', 12]]) {
  ev('Q=null'); ev(`VIEWS.${m}('')`); const ts = ev('Q?Q.ids.map(i=>MCQ[i].t):[]'); const base = m === 'battle' && !l.length ? [2, 4, 5, 10] : null;
  must(m + ', ' + nm, ts.every(t => base ? base.includes(t) : ok(t)) && (m === 'fixmist' || ts.length === Math.min(size, base ? 99 : mc)));
  if (ts.length && (m === 'marathon' || m === 'battle')) { ev("Q.i=Q.ids.length-1;Q.phase='done';ACT.next()"); must(m + ' keeps the filter when it goes on, ' + nm, ev('Q.ids.map(i=>MCQ[i].t)').every(t => base ? base.includes(t) : ok(t))); }
 }
 must('flashcards, ' + nm, ev('dueCards().map(i=>BQ.CARDS[i][0])').every(ok) && ev('dueCards().length') === ev('BQ.CARDS.map(c=>c[0])').filter(ok).length);
}
set([4, 5]); ev("ACT.tf('4')"); must('pressing a topic again removes it', ev('TF.join()') === '5'); must('choice is kept for a refresh', ss['bigdata-quest-topics'] === '[5]'); ev('ACT.tf(0)'); must('All topics clears it', ev('TF.length') === 0);
ev('ACT.tf(5)'); ev("VIEWS.study('4')"); must("a lecture's own MCQ button still uses that lecture", ev('Q.ids.every(i=>MCQ[i].t===4)'));
console.log(bad ? bad + ' of ' + n + ' filter checks FAILED' : n + ' filter checks passed'); process.exitCode = bad ? 1 : 0;
