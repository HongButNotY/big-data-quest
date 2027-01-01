/* Optional login. Signing in with Google copies your progress to your own private save, so it follows you to other devices.
   Without login nothing here runs, and nothing leaves this browser. API keys and unfinished answers are never sent. */
const SYNC = (() => {
"use strict";
/* These values are public by design. The database rules are what protect each save. */
const CFG = { apiKey: 'AIzaSyDAN-V_7UUAakNWsY3JUkoLOgbroBzOuGs', authDomain: 'ppis-quest.firebaseapp.com', databaseURL: 'https://ppis-quest-default-rtdb.asia-southeast1.firebasedatabase.app', projectId: 'ppis-quest', appId: '1:664446600582:web:c992dc41541b45f4b1d807' };
const SDK = m => 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + m + '.js';
const SITE = 'hongbutnoty.github.io', FLAG = 'bigdata-quest-signed', OWNER = 'bigdata-quest-owner';
const SK = ['xp', 'q', 'c', 'scn', 'mocks', 'badges', 'days', 'read', 'dump', 'seq', 'pair', 'calc', 'tick', 'tt', 'exam', 'start', 'mins', 'sure', 'st', 'best', 'ep'];
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } };

/* ---- Merging (no network) ---- */
const pack = s => Object.fromEntries(SK.map(k => [k, s[k]]));
const canon = x => Array.isArray(x) ? '[' + x.map(v => canon(v === undefined ? null : v)).join() + ']' : x && typeof x === 'object' ? '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join() + '}' : JSON.stringify(x);
const when = r => r.u || r.at || 0;
/* After "Delete my progress" (ep = when), older work from another device must not come back. */
function since(s, ep) {
 const f = (o, ok) => Object.fromEntries(Object.entries(o).filter(([k, v]) => ok(v, k)));
 return Object.assign({}, s, { xp: 0, badges: {}, read: {}, dump: {}, seq: {}, pair: {}, calc: { n: 0, ok: 0 }, best: { mara: 0, battle: 0 }, ep,
  q: f(s.q, x => x.at > ep), c: f(s.c, x => x.at > ep), mocks: s.mocks.filter(m => m.at > ep), scn: f(Object.fromEntries(Object.entries(s.scn).map(([k, a]) => [k, a.filter(r => r.at > ep)])), a => a.length),
  days: f(s.days, (v, k) => k > iso(ep)), tick: f(s.tick, (v, k) => (s.tt[k] || 0) > ep), tt: f(s.tt, t => t > ep) });
}
const each = (a, b, fn) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = !(k in a) ? b[k] : !(k in b) ? a[k] : fn(a[k], b[k], k); return o; };
const list = (a, b, max) => { const m = new Map(b.map(r => [r.at, r])); a.forEach(r => { const o = m.get(r.at); if (!o || when(r) >= when(o)) m.set(r.at, r); }); return [...m.values()].sort((x, y) => x.at - y.at).slice(-max); };
/* a = this browser, b = the account. The newer result wins for each question. */
function merge(a, b) {
 if (a.ep > b.ep) b = since(b, a.ep); else if (b.ep > a.ep) a = since(a, b.ep);
 const newer = (x, y) => (x.at || 0) !== (y.at || 0) ? ((x.at || 0) > (y.at || 0) ? x : y) : (x.n || 0) >= (y.n || 0) ? x : y;
 const big = (x, y) => Math.max(+x || 0, +y || 0), set = a.st >= b.st ? a : b, tt = each(a.tt, b.tt, big);
 return { xp: big(a.xp, b.xp), q: each(a.q, b.q, newer), c: each(a.c, b.c, newer), scn: each(a.scn, b.scn, (x, y) => list(x, y, 12)), mocks: list(a.mocks, b.mocks, 8),
  badges: Object.assign({}, b.badges, a.badges), days: each(a.days, b.days, (x, y) => each(x, y, big)), read: each(a.read, b.read, (x, y) => x > y ? x : y),
  dump: each(a.dump, b.dump, (x, y) => x.length >= y.length ? x : y), seq: Object.assign({}, b.seq, a.seq), pair: each(a.pair, b.pair, (x, y) => typeof x === 'number' && typeof y === 'number' ? big(x, y) : (x && x.n || 0) >= (y && y.n || 0) ? x : y),
  calc: a.calc.n >= b.calc.n ? a.calc : b.calc, tick: each(a.tick, b.tick, (x, y, k) => (a.tt[k] || 0) >= (b.tt[k] || 0) ? x : y), tt,
  exam: set.exam, mins: set.mins, sure: set.sure, st: set.st, start: a.st === b.st ? (a.start < b.start ? a.start : b.start) : set.start, best: each(a.best, b.best, big), ep: big(a.ep, b.ep) };
}

/* ---- Account ---- */
let fb = null, loading = null, user = null, st = 'off', last = 0, lastTry = 0, busy = false, again = false, timer = 0, dirtyNow = false;
const here = () => location.protocol === 'https:' && location.hostname === SITE;
const draw = () => {
 const b = $('bCloud'); if (b) { b.textContent = !user ? 'Sign in' : { ok: 'Saved online', err: 'Sync problem', offline: 'Offline' }[st] || 'Syncing'; b.title = user ? 'Signed in. Progress is copied to your account.' : 'Optional: save progress across devices'; }
 if (typeof VIEW !== 'undefined' && VIEW[0] === 'account') VIEWS.account();
};
function load() {
 if (loading) return loading;
 return loading = (async () => {
  const [A, U, D] = await Promise.all([import(SDK('app')), import(SDK('auth')), import(SDK('database'))]);
  const app = A.initializeApp(CFG, 'bigdata'); fb = { U, D, auth: U.getAuth(app), db: D.getDatabase(app) };
  U.onAuthStateChanged(fb.auth, u => { user = u && !u.isAnonymous ? u : null; if (user) { ls.set(FLAG, '1'); if (owner()) sync(); } else { st = 'off'; } draw(); });
 })().catch(e => { loading = null; st = 'noload'; draw(); throw e; });
}
/* This browser may hold progress that belongs to another account. Returns true when it is fine to go on. */
function owner() {
 const o = ls.get(OWNER);
 if (o && o !== user.uid && !confirm('This browser has progress from another account. Press OK to add it to your account, or Cancel to remove it from this browser and load only yours.')) { S = clean(null); S.start = ''; S = clean(pack(S)); store(); }
 ls.set(OWNER, user.uid); return true;
}
const ref = () => fb.D.ref(fb.db, 'bigdata/' + user.uid);
const parse = v => { try { return v && v.d ? clean(JSON.parse(v.d)) : null; } catch (e) { return null; } };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
async function sync() {
 clearTimeout(timer); timer = 0; if (!user || !fb) return; if (busy) { again = true; return; }
 if (!navigator.onLine) { st = 'offline'; return draw(); }
 busy = true; dirtyNow = false; lastTry = Date.now(); st = 'busy'; draw(); const uid = user.uid;
 try {
  const t = fb.D.runTransaction(ref(), cur => { const r = parse(cur), d = canon(r ? merge(S, r) : pack(S)); return cur && cur.d === d ? undefined : { d, t: Date.now() }; }, { applyLocally: false });
  const res = await Promise.race([t, new Promise((f, no) => setTimeout(() => no(new Error('timeout')), 20000))]);
  if (!user || user.uid !== uid) return;
  const r = parse(res.snapshot.val());
  if (r) { const before = canon(pack(S)), m = merge(S, r); if (canon(m) !== before) { Object.assign(S, m); store(); hud(); if (['home', 'ready', 'plan', 'mistakes', 'scn', 'mocks'].includes(VIEW[0])) VIEWS[VIEW[0]](VIEW[1]); toast('Progress updated from your account.'); } }
  st = 'ok'; last = Date.now();
 } catch (e) { st = 'err'; console.warn('Sync failed:', e.code || e.message); dirtyNow = true; }
 finally { busy = false; draw(); if (again) { again = false; dirty(); } }
}
function dirty() { dirtyNow = true; if (!user || timer) return; timer = setTimeout(sync, Math.max(3000, 12000 - (Date.now() - lastTry))); }
async function signIn() {
 try { await load(); const p = new fb.U.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await fb.U.signInWithPopup(fb.auth, p); toast('Signed in. Your progress is now saved online too.'); }
 catch (e) { const c = e.code || ''; if (/popup-closed|cancelled-popup/.test(c)) return; toast(/popup-blocked/.test(c) ? 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.' : 'Sign-in did not work. Check your connection and try again.'); }
}
async function signOut() { if (!user) return; if (dirtyNow) await sync(); await fb.U.signOut(fb.auth); ls.set(FLAG, null); toast('Signed out. Your progress is still in this browser and in your account.'); }
async function removeCopy() {
 if (!user || !confirm('Delete the copy of your progress in your account and sign out? The progress in this browser stays.')) return;
 try { clearTimeout(timer); timer = 0; await fb.D.remove(ref()); dirtyNow = false; await fb.U.signOut(fb.auth); ls.set(FLAG, null); ls.set(OWNER, null); toast('Online copy deleted.'); } catch (e) { toast('That did not work. Check your connection and try again.'); }
}
function init() {
 if (!here()) return;
 if (ls.get(FLAG)) load().catch(() => { });
 document.addEventListener('visibilitychange', () => { if (!user) return; if (document.hidden ? dirtyNow : Date.now() - last > 30000) sync(); });
 addEventListener('online', () => { if (user) sync(); else if (ls.get(FLAG)) load().catch(() => { }); });
 draw();
}
return { merge, pack, canon, dirty, sync, signIn, signOut, removeCopy, load, init, here, site: 'https://' + SITE + '/big-data-quest/', get user() { return user; }, get st() { return st; }, get last() { return last; }, get ready() { return !!fb; } };
})();

if (typeof VIEWS !== 'undefined') {
 VIEWS.account = () => {
  const u = SYNC.user, t = SYNC.last ? new Date(SYNC.last).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
  app(`${back()}<div class="panel"><h2>Save progress across devices</h2>${!SYNC.here() ? `<p>Login works on the online site only. Progress here is saved in this browser.</p><div class="row"><a class="go" href="${SYNC.site}" target="_blank" rel="noopener">Open the online site</a></div><p class="note">To move this progress there, press Save a backup in Settings here, then Load a backup there.</p>`
   : u ? `<p>Signed in as <b>${esc(u.displayName || u.email || 'you')}</b>.</p><p role="status">${{ ok: 'Everything is saved online' + (t ? ' (' + t + ')' : '') + '.', err: 'The last sync did not work. Your progress is safe in this browser and will be sent later.', offline: 'You are offline. Your progress will be sent when you are back online.' }[SYNC.st] || 'Syncing...'}</p><div class="row"><button class="go" data-a="syncnow">Sync now</button><button class="ghost" data-a="signout">Sign out</button><button class="ghost" data-a="cloudwipe">Delete online copy</button></div>`
    : `<p>Login is optional. Without it, your progress is saved in this browser.</p><p>If you sign in with Google on your laptop and phone, both show the same progress. What you did here is added to your account.</p><div class="row"><button class="go" data-a="signin">Sign in with Google</button></div>${SYNC.st === 'noload' ? '<p class="note">The sign-in service could not load. Check your connection.</p>' : ''}`}
   <p class="note">Saved to your account: your scores, marks, past mock exams with their answers, plan and settings. Only you can open it. Never sent: API keys and unfinished answers.</p></div>`);
  if (SYNC.here() && !SYNC.ready && SYNC.st !== 'noload') SYNC.load().catch(() => { });
 };
 ACT.signin = () => SYNC.signIn(); ACT.signout = () => SYNC.signOut(); ACT.syncnow = () => SYNC.sync(); ACT.cloudwipe = () => SYNC.removeCopy();
}
