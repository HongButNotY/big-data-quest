/* Login sync: merging rules, then two pretend devices sharing one pretend account. */
const fs = require('fs'), vm = require('vm'), D = require('path').join(__dirname, '..') + '/';
let bad = 0, n = 0; const must = (t, c) => { n++; if (!c) { bad++; console.log('FAIL ' + t); } };
const data = ['topics', 'cards', 'mcq_02_03', 'mcq_04', 'scenarios_a', 'scenarios_b'].map(f => fs.readFileSync(D + 'data/' + f + '.js', 'utf8')).join('\n');
const core = fs.readFileSync(D + 'js/core.js', 'utf8').replace('"use strict";', ''), sync = fs.readFileSync(D + 'js/sync.js', 'utf8').replace(/import\(SDK\('(\w+)'\)\)/g, "FAKE('$1')");
const cloud = { v: {}, writes: 0, denied: false };
function device(uid, host) {
 const store = {}, asked = []; let cb, signed = null;
 const c = { console: { log: console.log, warn() { } }, document: { getElementById: () => null, addEventListener() { }, hidden: false }, navigator: { onLine: true }, location: { protocol: 'https:', hostname: host || 'hongbutnoty.github.io' }, addEventListener() { }, setTimeout: (f, ms) => { const t = setTimeout(f, ms); t.unref(); return t; }, clearTimeout,
  localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] }, confirm: m => { asked.push(m); return c.say !== false; }, Math, Date, JSON,
  FAKE: async m => ({ app: { initializeApp: () => 1 }, auth: { getAuth: () => 1, onAuthStateChanged: (a, f) => { cb = f; f(signed); }, GoogleAuthProvider: function () { this.setCustomParameters = () => { }; }, signInWithPopup: async () => { signed = { uid: c.uid }; cb(signed); }, signOut: async () => { signed = null; cb(null); } },
   database: { getDatabase: () => 1, ref: (d, p) => p, remove: async p => { delete cloud.v[p]; }, runTransaction: async (p, f) => { if (cloud.denied) throw { code: 'PERMISSION_DENIED' }; f(null); await new Promise(r => setTimeout(r, 2)); const o = f(cloud.v[p] || null); if (o !== undefined) { cloud.v[p] = o; cloud.writes++; } return { snapshot: { val: () => cloud.v[p] || null } }; } } })[m] };
 c.window = c; c.uid = uid; vm.createContext(c);
 vm.runInContext(data + '\n' + core + '\n' + "function hud(){} let VIEW=['x',''];const VIEWS={},ACT={};\n" + sync + "\nfunction ev(s){return eval(s)}", c); c.asked = asked; c.store = store; return c;
}
const wait = ms => new Promise(r => setTimeout(r, ms)), ids = c => c.ev("JSON.stringify(Object.keys(S.q).sort())");
(async () => {
 const A = device('u1'), B = device('u1');
 must('no login: nothing is sent', (A.ev("answered('4.1',true,true);S.xp=50;save()"), await wait(5), cloud.writes === 0));
 const go = async c => { await c.ev('SYNC.signIn()'); await wait(15); await c.ev('SYNC.sync()'); await wait(8); };
 await go(A); must('first login uploads progress', cloud.writes === 1 && cloud.v['bigdata/u1'].d.includes('"4.1"'));
 must('no keys, drafts or half-done mock in the save', !/draft|apikey|"mock"/.test(cloud.v['bigdata/u1'].d));
 B.ev("answered('4.2',false,true);S.scn.s4a=[{at:5000,s:3,p:{}}];S.xp=20;save()"); await go(B);
 must('second device gets both', ids(B) === '["4.1","4.2"]' && B.ev('S.xp') === 50);
 await A.ev('SYNC.sync()'); must('first device gets both', ids(A) === '["4.1","4.2"]' && A.ev('S.scn.s4a.length') === 1);
 const w = cloud.writes; await A.ev('SYNC.sync()'); await B.ev('SYNC.sync()'); must('nothing new means no extra writes', cloud.writes === w);
 A.ev("answered('4.2',true,true)"); B.ev("answered('4.1',false,true)"); await wait(3); await A.ev('SYNC.sync()'); await B.ev('SYNC.sync()'); await A.ev('SYNC.sync()');
 must('newer answer wins on both', A.ev("S.q['4.2'].r") === 1 && B.ev("S.q['4.2'].r") === 1 && A.ev("S.q['4.1'].r") === 0 && B.ev("S.q['4.1'].r") === 0);
 A.ev("S.scn.s4a[0].s=6;S.scn.s4a[0].u=Date.now();save()"); const same = A.ev("window.R=S.scn.s4a[0];1"); await A.ev('SYNC.sync()'); await B.ev('SYNC.sync()');
 must('a corrected mark travels', B.ev('S.scn.s4a[0].s') === 6 && B.ev('S.scn.s4a.length') === 1); must('the open result stays linked', A.ev('R===S.scn.s4a[0]'));
 A.ev("S.exam='2027-01-15';S.st=Date.now();S.tick.l4=1;S.tt.l4=Date.now();save()"); await A.ev('SYNC.sync()'); await B.ev('SYNC.sync()'); must('exam date and ticks travel', B.ev('S.exam') === '2027-01-15' && B.ev('S.tick.l4') === 1);
 B.ev("S.tick.l4=0;S.tt.l4=Date.now()+5;save()"); await B.ev('SYNC.sync()'); await A.ev('SYNC.sync()'); must('an untick travels', A.ev('S.tick.l4') === 0);
 await wait(5); A.ev('S=clean(null);S.ep=S.st=Date.now();save()'); await A.ev('SYNC.sync()'); await wait(5); B.ev("answered('3.1',true,true)"); await B.ev('SYNC.sync()'); await A.ev('SYNC.sync()');
 must('deleted progress stays deleted, new work is kept', ids(A) === '["3.1"]' && ids(B) === '["3.1"]');
 await A.ev('SYNC.signOut()'); A.ev('S=clean(null);save()'); await wait(3); await go(A); must('wiping while signed out does not wipe the account', ids(A) === '["3.1"]');
 cloud.denied = true; A.ev("answered('3.2',true,true)"); await A.ev('SYNC.sync()'); must('a refused sync keeps local progress', A.ev("!!S.q['3.2']") && A.ev('SYNC.st') === 'err'); cloud.denied = false; await A.ev('SYNC.sync()'); must('and sends it later', cloud.v['bigdata/u1'].d.includes('"3.2"'));
 cloud.v['bigdata/u1'] = { d: '{"q":"bad","mocks":{},"xp":"<b>"}', t: 1 }; await A.ev('SYNC.sync()'); must('a damaged save cannot break the site', A.ev("typeof S.xp==='number'&&!!S.q['3.2']&&Array.isArray(S.mocks)"));
 await A.ev('SYNC.signOut()'); A.uid = 'u2'; A.say = false; await go(A); must('another account does not get the first one\'s progress', A.asked.some(x => /another account/.test(x)) && ids(A) === '[]' && !cloud.v['bigdata/u2'].d.includes('3.2') && cloud.v['bigdata/u1'].d.includes('3.2'));
 A.say = true; await A.ev('SYNC.removeCopy()'); must('online copy can be deleted', !cloud.v['bigdata/u2'] && A.ev('SYNC.user') === null);
 must('login is off outside the real site', device('u', 'localhost').ev('SYNC.here()') === false);
 console.log(bad ? bad + ' of ' + n + ' sync checks FAILED' : n + ' sync checks passed'); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.log('FAIL', e); process.exitCode = 1; });
