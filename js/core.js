/* Core: saved progress, helpers, scheduling, readiness and the study plan. */
"use strict";
const KEY = 'bigdata-quest-v1';
const ONLINE = typeof location !== 'undefined' && location.protocol === 'https:'; /* the GitHub site: no PDFs and no local helper there */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const DAY = 864e5;
const iso = d => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const today = () => iso(Date.now());
const dnum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };
const nice = s => new Date(s + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600); return (h ? h + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); };
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const half = x => (Math.round(x * 10) / 10).toString();

const FRESH = { v: 1, xp: 0, name: '', q: {}, c: {}, scn: {}, draft: {}, mocks: [], mock: null, badges: {}, days: {}, read: {}, dump: {}, seq: {}, pair: {}, calc: { n: 0, ok: 0 }, exam: '2027-01-04', start: '', mins: 120, tick: {}, sure: true, music: false, sfx: true, mv: 35, fv: 60, theme: 'auto', best: { mara: 0, battle: 0 }, tt: {}, st: 0, ep: 0 };
function clean(o) { /* accept only the expected shape, so a damaged backup cannot break the site */
 const s = JSON.parse(JSON.stringify(FRESH)); if (!o || typeof o !== 'object') o = {};
 for (const k in FRESH) if (o[k] !== undefined && o[k] !== null && typeof o[k] === typeof (FRESH[k] === null ? o[k] : FRESH[k]) && Array.isArray(o[k]) === Array.isArray(FRESH[k] === null ? o[k] : FRESH[k])) s[k] = o[k];
 s.best = Object.assign({ mara: 0, battle: 0 }, s.best); s.calc = Object.assign({ n: 0, ok: 0 }, s.calc);
 if (!/^\d{4}-\d\d-\d\d$/.test(s.exam)) s.exam = FRESH.exam; if (!/^\d{4}-\d\d-\d\d$/.test(s.start)) s.start = today(); return s;
}
let S; try { S = clean(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { S = clean(null); }
let saveBad = false;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); saveBad = false; if (typeof SYNC !== 'undefined') SYNC.dirty(); } catch (e) { if (!saveBad) { saveBad = true; setTimeout(() => toast('Your browser is not saving progress. Use Backup in Settings.'), 0); } } }

const T = Object.fromEntries(BQ.TOPICS.map(t => [t.id, t])), TID = BQ.TOPICS.map(t => t.id);
const TIER = { vital: 'Very important', important: 'Important', listed: 'On the exam list', scan: 'Scan only' };
const MCQ = {}; for (const t in BQ.MCQ) BQ.MCQ[t].forEach((r, i) => { const id = t + '.' + i; MCQ[id] = { id, t: +t, d: r[0], q: r[1], a: r[2], w: r[3], e: r[4], s: r[5] }; });
const byTopic = t => Object.values(MCQ).filter(q => q.t === t);
const SCN = Object.fromEntries(BQ.SCN.map(s => [s.id, s]));
/* Topic filter for every question mode. Empty means all topics. It lasts until the tab is closed. */
let TF = (() => { try { return JSON.parse(sessionStorage.getItem('bigdata-quest-topics') || '[]').filter(t => TID.includes(t)); } catch (e) { return []; } })();
const inTF = t => !TF.length || TF.includes(t), tfOr = d => TF.length ? TF.slice() : d, tfName = () => TF.map(t => 'L' + t).join(', ');
function toggleTF(t) { TF = !t ? [] : TF.includes(t) ? TF.filter(x => x !== t) : TF.concat(t).sort((a, b) => a - b); try { sessionStorage.setItem('bigdata-quest-topics', JSON.stringify(TF)); } catch (e) { } }
const scnFor = t => BQ.SCN.filter(s => s.t.includes(t));
const RANKS = [[0, 'Intern'], [200, 'Data Collector'], [600, 'Pipeline Builder'], [1200, 'Cluster Operator'], [2200, 'HBase Architect'], [3600, 'ML Engineer'], [5500, 'Chief Data Officer']];
const rank = () => { let i = 0; while (RANKS[i + 1] && S.xp >= RANKS[i + 1][0]) i++; const a = RANKS[i][0], b = RANKS[i + 1] ? RANKS[i + 1][0] : a; return { i: i + 1, n: RANKS[i][1], p: b > a ? (S.xp - a) / (b - a) : 1, next: b }; };
const daysLeft = () => dnum(S.exam) - dnum(today());

function dayLog() { const k = today(); return S.days[k] || (S.days[k] = { m: 0, q: 0, ok: 0 }); }
function streak() { let n = 0, d = Date.now(); if (!S.days[iso(d)] || !(S.days[iso(d)].q || S.days[iso(d)].m >= 1)) d -= DAY; while (S.days[iso(d)] && (S.days[iso(d)].q || S.days[iso(d)].m >= 1)) { n++; d -= DAY; } return n; }
function addXp(n) { const r = rank().i; S.xp += Math.max(0, Math.round(n)); save(); hud(); if (rank().i > r) { toast('New rank: ' + rank().n); SND.jingle('mastered'); } }
const BADGES = [
 ['first', 'First steps', 'Answer 10 questions', () => Object.values(S.days).reduce((a, d) => a + d.q, 0) >= 10],
 ['vital', 'Big four', 'Reach 60% in Lectures 2, 4, 5 and 10', () => [2, 4, 5, 10].every(t => ready(t).all >= .6)],
 ['scn1', 'Exam writer', 'Finish your first scenario question', () => Object.keys(S.scn).length > 0],
 ['scn8', 'Full marks', 'Get 8 out of 8 in a scenario question', () => Object.values(S.scn).some(a => a.some(x => x.s >= 8))],
 ['mock', 'First mock done', 'Finish a mock exam', () => S.mocks.length > 0],
 ['mock28', 'Strong paper', 'Get 28 or more out of 40 in a mock', () => S.mocks.some(m => m.s >= 28)],
 ['calc', 'Calculator', 'Get 15 calculation drills right', () => S.calc.ok >= 15],
 ['cards', 'Memory bank', 'Review 50 flashcards', () => Object.values(S.c).reduce((a, c) => a + c.n, 0) >= 50],
 ['streak3', 'Three in a row', 'Study 3 days in a row', () => streak() >= 3],
 ['tame', 'Mistake tamer', 'Fix 10 of your mistakes', () => Object.values(S.q).filter(q => q.w && q.r >= 2).length >= 10],
 ['boss', 'Boss beaten', 'Win a battle', () => S.best.battle > 0]
];
function badges() { for (const [id, n, , f] of BADGES) if (!S.badges[id]) { let ok = false; try { ok = f(); } catch (e) { } if (ok) { S.badges[id] = today(); save(); toast('Badge: ' + n); SND.jingle('mastered'); } } }

/* Spaced practice: the gap grows after each right answer, but stays short enough to come back before the exam. */
function nextGap(r) { const left = Math.max(1, daysLeft()); return Math.max(1, Math.min([0, 1, 2, 4, 7, 12][Math.min(r, 5)], Math.ceil(left * .3))); }
const due = x => x && x.due !== undefined && x.due <= dnum(today());
function answered(id, ok, sure) {
 const x = S.q[id] || (S.q[id] = { r: 0, n: 0, k: 0, w: 0 }); x.n++; const d = dayLog(); d.q++;
 if (ok) { x.k++; x.r = Math.min(5, x.r + (sure === false ? 0 : 1)) || 1; d.ok++; } else { x.r = 0; x.w++; if (sure) x.h = (x.h || 0) + 1; }
 x.due = dnum(today()) + (ok ? nextGap(x.r) : 0); x.at = Date.now(); save();
}
function cardDone(i, g) { const x = S.c[i] || (S.c[i] = { r: 0, n: 0 }); x.n++; if (g === 0) x.r = 0; else x.r = Math.min(5, x.r + g); x.due = dnum(today()) + (g === 0 ? 0 : nextGap(x.r)); x.at = Date.now(); dayLog().q++; save(); }

/* How ready is each topic? Questions count 40%, scenario answers 60%, because the exam is all scenarios. */
function ready(t) {
 const qs = byTopic(t); const mcq = qs.length ? qs.reduce((a, q) => { const x = S.q[q.id]; return a + (x ? (x.r >= 2 ? 1 : x.r === 1 ? .6 : .1) : 0); }, 0) / qs.length : 0;
 const need = Math.min(3, scnFor(t).length), sc = scnFor(t).map(s => S.scn[s.id]).filter(Boolean).map(a => { const l = a[a.length - 1]; return l.s / 8; }).sort((a, b) => b - a).slice(0, 3);
 const scn = need ? sc.reduce((a, b) => a + b, 0) / need : null;
 return { mcq, scn, all: scn === null ? mcq : mcq * .4 + scn * .6, done: qs.filter(q => S.q[q.id] && S.q[q.id].r >= 2).length, n: qs.length, sn: sc.length };
}
const projected = () => TID.reduce((a, t) => a + T[t].w / 100 * ready(t).all, 0) * 40;

/* Pick questions: heavier topics, unseen, due and wrong ones come first, then the order is mixed. */
function smartPick(n, topics) {
 const pool = Object.values(MCQ).filter(q => !topics || topics.includes(q.t)); const cnt = {}; pool.forEach(q => cnt[q.t] = (cnt[q.t] || 0) + 1);
 const sc = pool.map(q => { const x = S.q[q.id]; const need = !x ? 1 : x.r === 0 ? 2.4 : due(x) ? 1.5 : x.r === 1 ? .5 : .12; return [q.id, Math.pow(Math.random(), 1 / ((topics && topics.length === 1 ? 1 : T[q.t].w / cnt[q.t]) * need * (x && x.h && x.r < 2 ? 1.5 : 1) + 1e-6))]; });
 return shuffle(sc.sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]));
}
const mistakes = () => Object.keys(S.q).filter(id => MCQ[id] && S.q[id].w && S.q[id].r < 2).sort((a, b) => (S.q[b].h || 0) - (S.q[a].h || 0) || S.q[b].w - S.q[a].w);
const dueCards = () => { const a = BQ.CARDS.map((c, i) => i).filter(i => inTF(BQ.CARDS[i][0])), d = a.filter(i => due(S.c[i])), n = a.filter(i => !S.c[i]); n.sort((a, b) => T[BQ.CARDS[b][0]].w - T[BQ.CARDS[a][0]].w); return shuffle(d).concat(n); };
const weakest = (list) => list.slice().sort((a, b) => T[b].w * (1 - ready(b).all) - T[a].w * (1 - ready(a).all))[0];

/* Day-by-day plan. Learn the heavy topics first, come back to each one on later days, then move to full papers. */
/* A task is done if you tick it, or if your saved work shows it. An untick (0) wins over saved work. */
const mcqDone = x => Object.keys(S.q).filter(id => id.split('.')[0] === String(x)).length;
function done(t) {
 if (S.tick[t.id] !== undefined) return !!S.tick[t.id];
 const m = /^([lqs])(\d+)$/.exec(t.id); if (!m) return false; const x = +m[2];
 if (m[1] === 'q') return mcqDone(x) >= 8;
 if (m[1] === 's') return scnFor(x).some(s => (S.scn[s.id] || []).some(r => !r.mock));
 return T[x].tier === 'vital' || T[x].tier === 'important' ? !!S.dump[x] : mcqDone(x) >= 5;
}
const missed = plan => plan.filter(p => p.d < today()).flatMap(p => p.t).filter(t => /^[lqs]\d/.test(t.id) && !done(t));
function buildPlan() {
 const a = dnum(S.start), z = dnum(S.exam), D = clamp(z - a, 1, 150), h = S.mins, out = [], queue = [4, 2, 5, 10, 6, 3, 11, 7, 8, 9, 12, 13];
 const learnEnd = D === 1 ? 0 : clamp(Math.ceil((D - 1) * .55), 1, 8), cap = learnEnd ? Math.ceil(4 / learnEnd) : 0, rot = [4, 2, 5, 10, 6, 4, 10, 5, 2, 11, 4, 5, 10, 2, 3]; let ri = 0, mockN = 0, prev = [];
 for (let i = 0; i < D; i++) {
  const d = iso((a + i) * DAY + 12 * 36e5), t = []; let sum = 0, k = 'Learn';
  const put = (id, m, x, go, force) => { const opt = !force && t.length > 0 && sum + m > h * 1.1; if (!opt) sum += m; t.push({ id: /^[lqs]\d/.test(id) ? id : d + '.' + id, m, x, go, opt }); };
  const fits = m => sum + m <= h * 1.1;
  const learn = (x, force) => { const v = T[x].tier, n = 'L' + x + ' ' + T[x].short;
   if (v === 'vital') { put('l' + x, 25, 'Learn ' + n + ', then close the notes and do a brain dump', 'topic:' + x, force); put('q' + x, 15, 'MCQs for ' + n, 'study:' + x, force); put('s' + x, 20, 'One scenario question on ' + n, 'scn:' + x, force); }
   else if (v === 'important') { put('l' + x, 15, 'Learn ' + n, 'topic:' + x, force); put('q' + x, 10, 'MCQs for ' + n, 'study:' + x, force); put('s' + x, 20, 'One scenario question on ' + n, 'scn:' + x, force); }
   else put('l' + x, v === 'listed' ? 20 : 10, (v === 'listed' ? 'Read ' : 'Scan ') + n + ' and do its MCQs', 'topic:' + x, force); };
  const cost = x => ({ vital: 60, important: 45, listed: 20, scan: 10 }[T[x].tier]);
  if (i === D - 1) { k = 'Light day before the exam'; put('sheet', 25, 'Read the cram sheet, then close it and say it from memory', 'cram', 1); put('calc', 10, 'Do 5 calculation drills', 'calc', 1); put('mist', 15, 'Go through your mistakes one more time', 'mistakes', 1); put('cards', 10, 'Flashcards that are due', 'cards', 1); put('sleep', 0, 'Stop early, pack your things and sleep well', '', 1); }
  else {
   if (i > 0) put('cards', 10, 'Flashcards that are due', 'cards', 1);
   const now = [];
   if (i < learnEnd && queue.length) { for (let n = 0; n < cap && queue.length && T[queue[0]].tier === 'vital'; n++) { const x = queue.shift(); learn(x, 1); now.push(x); }
    if (prev.length && fits(20)) put('rev', 20, 'From yesterday: a scenario question on L' + prev[0] + ' ' + T[prev[0]].short + ', no notes', 'scn:' + prev[0]); }
   else if (D <= 5 || (D - 2 - i) % 2 === 0) { k = 'Exam practice'; mockN++; put('mock', 80, 'Mock exam ' + mockN + ', timed, no notes', 'mock', 1); put('fix', 25, 'Read the marking, then redo your weakest part', 'mocks'); }
   else { k = 'Mixed practice'; const x = rot[ri++ % rot.length], y = rot[ri++ % rot.length]; put('sa', 25, 'Scenario question: L' + x + ' ' + T[x].short, 'scn:' + x, 1); put('sb', 25, 'Scenario question: L' + y + ' ' + T[y].short, 'scn:' + y); put('mist', 10, 'Fix your mistakes', 'mistakes'); }
   while (queue.length && T[queue[0]].tier !== 'vital' && fits(cost(queue[0]))) { const x = queue.shift(); learn(x); now.push(x); }
   if (i === D - 2) while (queue.length) learn(queue.shift());
   if (i >= learnEnd && k === 'Mixed practice') { put('smart', 15, 'Smart practice, 10 mixed MCQs', 'smart'); put('calc', 10, 'Calculation drills', 'calc'); put('dump', 10, 'Brain dump: L' + rot[ri % rot.length], 'dump:' + rot[ri % rot.length]); }
   if (k === 'Learn') { const f = (id, x, go) => fits(10) && put(id, 10, x, go); if (now.includes(4) || now.includes(10)) f('calc', 'Calculation drills', 'calc'); if (now.includes(4) || now.includes(5) || now.includes(10)) f('ord', 'Put the steps in order', 'order'); if (now.includes(2) || now.includes(5)) f('pair', 'Confused pairs', 'pairs'); }
   for (let n = 0; k === 'Mixed practice' && n < 5 && fits(25); n++) { const x = rot[ri++ % rot.length]; put('x' + n, 25, 'Scenario question: L' + x + ' ' + T[x].short, 'scn:' + x); }
   prev = now.filter(x => scnFor(x).length);
  }
  t.sort((x, y) => x.opt - y.opt); out.push({ d, t, k, m: sum, over: sum > h * 1.1 });
 }
 return out;
}
/* Slide references such as "L04 s20" open the PDF at that page. The PDFs live next to this folder, in 01_Lecture_Slides. */
const DECKS = ['', 'L01_Introduction_to_Module', 'L02_Big_Data_Introduction', 'L03_Overview_of_Big_Data_Technologies', 'L04_Hadoop_Big_Data_Solution', 'L05_Apache_HBase', 'L06_Apache_Spark', 'L07_Apache_Hive', 'L08_Apache_Pig', 'L09_Apache_Impala', 'L10_Big_Data_and_Machine_Learning', 'L11_Big_Data_Analytic_Tools', 'L12_End_to_End_Architecture', 'L13_Trends_and_Future_Directions', 'L14_Course_Review'];
const slideUrl = (l, p) => (typeof location !== 'undefined' && location.protocol === 'file:' ? '../01_Lecture_Slides/' : 'slides/') + DECKS[l] + '.pdf#page=' + p;
function slides(src, lec) { let l = +lec || 0; return esc(src).replace(/(?:L(\d+) )?s(\d+)(?:-\d+)?/g, (m, a, p) => { if (a) l = +a; return DECKS[l] && !ONLINE ? `<a class="slide" href="${slideUrl(l, p)}" target="_blank" rel="noopener" title="Open the slide">${m}</a>` : m; }); }
function toast(m) { const b = $('toasts'); if (!b) return; const e = document.createElement('div'); e.className = 'toast'; e.textContent = m; b.appendChild(e); setTimeout(() => e.classList.add('out'), 3200); setTimeout(() => e.remove(), 3700); }
