/* Scenario questions (8 marks) and the mock exam (5 questions, 40 marks), with code marking and optional AI marking. */
"use strict";
let X = null, mockTick = null;
const partsHtml = (s, ans, ro) => s.parts.map(p => `<div class="part"><label for="a_${s.id}_${p.l}"><span class="pl">(${p.l})</span> <span>${esc(p.q)}</span> <span class="pm">[${plural(p.m, 'mark')}]</span></label>${ro ? '' : `<details class="cmdtip"><summary>${esc(p.cmd)}: what to write</summary><p>${esc(BQ.CMD[p.cmd].do)}<br><i>${esc(BQ.CMD[p.cmd].start)}</i></p></details>`}<textarea id="a_${s.id}_${p.l}" data-ans="${s.id}.${p.l}" rows="${2 + Math.ceil(p.m * 1.5)}" placeholder="Write your answer in full sentences" spellcheck="true">${esc(ans[p.l] || '')}</textarea><div class="wc" id="w_${s.id}_${p.l}"></div></div>`).join('');
const wc = t => (t.trim().match(/\S+/g) || []).length;
function ansInput(el) {
 const [id, l] = el.dataset.ans.split('.'); const store = X && X.mock ? S.mock.a : S.draft; (store[id] || (store[id] = {}))[l] = el.value; const w = $('w_' + id + '_' + l); if (w) w.textContent = el.value.trim() ? plural(wc(el.value), 'word') : '';
 clearTimeout(ansInput.t); ansInput.t = setTimeout(save, 400);
}
const lastS = id => { const a = S.scn[id]; return a && a[a.length - 1]; };
function nextScn(t) { const l = scnFor(t); return l.slice().sort((a, b) => ((lastS(a.id) || { at: 0 }).at - (lastS(b.id) || { at: 0 }).at) || b.hot - a.hot)[0]; }
VIEWS.scn = t => { if (t) { const s = nextScn(+t); return s ? VIEWS.q(s.id) : go('home'); }
 SND.play('study'); const of = s => TF.length ? s.t.find(inTF) : s.t[0], l = BQ.SCN.filter(s => s.t.some(inTF));
 app(`${back()}<h2 class="sec">Scenario questions</h2><p class="note">Each one is 8 marks with parts, like the real exam. Write first, then check. The dots show how likely I think that style is.</p>${topicBar(TF.length ? plural(l.length, 'question') + ' on ' + tfName() + '.' : '')}${l.length ? '' : '<div class="panel">There are no scenario questions on these topics. Try the MCQs, or pick another topic.</div>'}${TID.filter(t => l.some(s => of(s) === t)).sort((a, b) => T[b].w - T[a].w).map(t => `<h3 class="sec">L${t} ${esc(T[t].name)}</h3><div class="slist">${l.filter(s => of(s) === t).map(s => { const r = lastS(s.id), also = s.t.filter(x => x !== t); return `<button class="sitem" data-a="go" data-v="q:${s.id}"><b>${esc(s.title)}</b><span>${s.parts.map(p => p.cmd).join(', ')}${also.length ? ' · also L' + also.join(', L') : ''}</span><span class="sm"><i class="hot" title="Likelihood">${'●'.repeat(s.hot)}${'○'.repeat(3 - s.hot)}</i>${r ? `<em>${half(r.s)}/8</em>` : '<em class="new">New</em>'}</span></button>`; }).join('')}</div>`).join('')}`); };
VIEWS.q = id => { const s = SCN[id]; if (!s) return go('scn'); stopTimer(); X = { id, t0: Date.now() }; SND.play('study');
 app(`${back('All scenario questions', 'go', 'scn')}<div class="panel exam"><div><span class="tag ip">L${s.t.join(', L')}</span> <span class="tag">8 marks</span> <span class="tag">Aim for about 20 minutes</span></div><h2>${esc(s.title)}</h2><p class="story">${esc(s.sc)}</p>${partsHtml(s, S.draft[id] || {})}<div class="row"><button class="go" data-a="markq" data-v="${id}">Mark my answer</button><button class="ghost" data-a="clearq" data-v="${id}">Clear</button><span class="note">Saved as you type.</span></div></div>`); document.querySelectorAll('[data-ans]').forEach(ansInput); };
ACT.clearq = id => { if (Object.values(S.draft[id] || {}).some(x => x.trim()) && !confirm('Clear all your answers for this question?')) return; delete S.draft[id]; save(); VIEWS.q(id); };

function markAll(s, ans) { const r = {}; s.parts.forEach(p => r[p.l] = MARKER.mark(p, ans[p.l], s.sc)); return r; }
const sumS = (s, r, ai) => s.parts.reduce((a, p) => a + (ai && ai[p.l] ? ai[p.l].score : r[p.l].score), 0);
ACT.markq = id => {
 const s = SCN[id], ans = Object.assign({}, S.draft[id]); if (!s.parts.some(p => (ans[p.l] || '').trim())) return toast('Write an answer first, even a short one.');
 const r = markAll(s, ans), prev = lastS(id), rec = { at: Date.now(), s: sumS(s, r), p: Object.fromEntries(s.parts.map(p => [p.l, r[p.l].score])) }; (S.scn[id] || (S.scn[id] = [])).push(rec); if (S.scn[id].length > 12) S.scn[id].shift();
 dayLog().q++; X = { id, ans, r, rec, ai: null, prev }; addXp(20 + rec.s * 8); badges(); save(); SND.jingle(rec.s >= 5 ? 'mastered' : 'start'); drawResult(); window.scrollTo(0, 0); if (AI.C.on && AI.auto() && !AI.ready()) ACT.askai();
};
const PCT = x => x >= .75 ? 'hi' : x >= .5 ? 'mid' : 'lo';
function partResult(s, p, ans, r, ai, key) {
 const f = ai || r, sc = ai ? ai.score : r.score;
 return `<div class="presult"><div class="phead"><span class="pl">(${p.l})</span><span class="pqq">${esc(p.q)}</span><span class="score ${PCT(sc / p.m)}">${half(sc)}/${p.m}</span></div>
 ${(ans || '').trim() ? `<blockquote class="mine">${esc(ans)}</blockquote>` : '<p class="note">You left this part empty.</p>'}
 ${ai ? `<div class="aibox"><b>AI mark: ${half(ai.score)}/${p.m}</b> <span class="note">Code mark: ${half(r.score)}/${p.m}</span>${ai.good ? `<p>${esc(ai.good)}</p>` : ''}${ai.missing ? `<p><b>To improve:</b> ${esc(ai.missing)}</p>` : ''}</div>` : ''}
 <ul class="pts">${r.pts.map((x, i) => `<li class="f${x.f * 2}"><button data-a="tick" data-v="${key}.${p.l}.${i}" ${ai ? 'disabled' : ''} aria-label="${x.f === 1 ? 'Found' : x.f ? 'Half' : 'Missing'}: ${esc(x.t)}. Press to change.">${x.f === 1 ? '✓' : x.f ? '½' : '✗'}</button><span>${esc(x.t)} <em>[${x.m}]</em>${x.f && x.words.length ? `<small>found: ${esc(x.words.slice(0, 6).join(', '))}</small>` : ''}</span></li>`).join('')}</ul>
 ${p.pts.reduce((a, x) => a + x[0], 0) > p.m + .01 ? `<p class="note">You do not need every point. The maximum is ${p.m}.</p>` : ''}${r.notes.map(n => `<p class="warn">${esc(n)}</p>`).join('')}
 <details class="model"${sc < p.m ? ' open' : ''}><summary>Model answer</summary><p>${esc(p.ans)}</p><small>${slides(p.src)}</small></details></div>`;
}
const aiBar = (st, key) => { if (!AI.C.on) return `<p class="note">Marked by the built-in code marker. For AI marking as well, turn it on in <button class="lnk" data-a="go" data-v="ai">AI marking</button>.</p>`;
 if (st && st.busy) return `<div class="status ai" role="status"><span class="spin"></span> ${esc(AI.prov().n)} is marking${st.msg ? ' ' + esc(st.msg) : ''}... <button class="ghost sm" data-a="stopai">Stop</button><br><small>The code mark below is ready to read now.${AI.isLocal() ? ' A local model can take a few minutes.' : ''}</small></div>`;
 return `<div class="status ai">${st && st.err ? `<b>AI marking did not work, so the code mark is used.</b> ${esc(st.err)}<br>` : ''}${st && st.ok ? `<b>Marked by AI${st.only ? ' (only the parts the code marker was unsure about)' : ''}.</b> ` : ''}<button class="ghost sm" data-a="${key}">${st && (st.ok || st.err) ? 'Ask again' : 'Ask AI to mark too'}</button> <span class="note">${esc(AI.prov().n)}${AI.model() ? ', ' + esc(AI.model()) : ''}</span></div>`; };
function drawResult() {
 const s = SCN[X.id], tot = X.rec.s, better = X.prev ? tot - X.prev.s : null;
 app(`${back('All scenario questions', 'go', 'scn')}<div class="panel"><div class="rhead"><div><h2>${esc(s.title)}</h2><p class="note">${better === null ? 'First try' : better > 0 ? 'Up ' + half(better) + ' from last time' : better < 0 ? 'Down ' + half(-better) + ' from last time' : 'Same as last time'}</p></div><div class="big ${PCT(tot / 8)}">${half(tot)}<small>/8</small></div></div>${aiBar(X.st, 'askai')}
 <p class="note">The marker looks for ideas, so it can miss an unusual but correct answer. Press a mark (✓ ½ ✗) to correct it yourself. Be honest.</p>${s.parts.map(p => partResult(s, p, X.ans[p.l], X.r[p.l], X.ai && X.ai[p.l], 'x')).join('')}
 <div class="row"><button class="go" data-a="go" data-v="q:${X.id}">Improve this answer</button><button class="go alt" data-a="go" data-v="scn:${s.t[0]}">Another on L${s.t[0]}</button><button class="ghost" data-a="go" data-v="topic:${s.t[0]}">Read the notes</button></div></div>`);
}
/* Change a tick by hand: missing, half, full. */
ACT.tick = v => {
 const [key, l, i] = v.split('.'); let s, r; if (key === 'x') { if (!X || !X.r) return; s = SCN[X.id]; r = X.r[l]; } else { if (!X || !X.res) return; s = SCN[key]; r = X.res[key][l]; }
 const p = s.parts.find(p => p.l === l), pt = r.pts[+i]; pt.f = pt.f === 1 ? 0 : pt.f + .5; pt.got = pt.m * pt.f; r.score = Math.min(p.m, Math.round(r.pts.reduce((a, x) => a + x.got, 0) * 2 + 1e-6) / 2); r.unsure = false; SND.fxPlay('click'); const y = scrollY;
 if (key === 'x') { X.rec.s = sumS(s, X.r, X.ai); X.rec.p[l] = r.score; X.rec.u = Date.now(); save(); drawResult(); } else { saveMockRes(); drawMockRes(); } scrollTo(0, y);
};
/* AI marking for one question. The saver sends only parts where the code marker was unsure. */
async function aiFor(s, ans, r) { let ps = s.parts.filter(p => (ans[p.l] || '').trim()); if (AI.C.saver) { const u = ps.filter(p => r[p.l].unsure); if (!u.length) return { ai: {}, only: true }; ps = u; } return { ai: ps.length ? await AI.grade(s, ps, ans) : {}, only: AI.C.saver }; }
ACT.askai = async () => {
 const x = X, why = AI.ready(); if (why) { x.st = { err: why }; return drawResult(); } if (x.st && x.st.busy) return; x.st = { busy: true }; drawResult();
 try { const o = await aiFor(SCN[x.id], x.ans, x.r); x.ai = o.ai; x.st = { ok: true, only: o.only }; if (!Object.keys(o.ai).length) { x.st = { ok: true, only: true }; toast('The code marker was sure about every part, so nothing was sent.'); } x.rec.s = sumS(SCN[x.id], x.r, x.ai); x.rec.ai = 1; x.rec.u = Date.now(); save(); badges(); }
 catch (e) { x.st = { err: e.message }; }
 if (X === x) { const y = scrollY; drawResult(); scrollTo(0, y); }
};
ACT.stopai = () => { if (X) X.halt = true; AI.cancel(); };

/* ---- Mock exam: 5 questions, 8 marks each, chosen like the predicted paper ---- */
const SLOTS = [[2], [4], [5], [10], [6, 3, 11]];
VIEWS.mock = () => {
 stopTimer(); if (S.mock) return runMock(); SND.play('lobby'); const best = S.mocks.length ? Math.max(...S.mocks.map(m => m.s)) : null;
 app(`${back()}<div class="panel"><h2>Mock exam</h2><p><b>5 questions, 8 marks each, 40 marks.</b> One each on Lectures 2, 4, 5 and 10, and one on Spark, databases or tool choice. That is the paper I think is most likely.</p><p class="note">The lecturer did not say how long the exam is. Choose a time, or practise with no limit.</p>${best !== null ? `<p>Your best so far: <b>${half(best)}/40</b> in ${plural(S.mocks.length, 'mock')}. <button class="lnk" data-a="go" data-v="mocks">See past mocks</button></p>` : ''}<div class="row">${[[120, '2 hours'], [90, '90 min'], [60, '1 hour'], [180, '3 hours'], [0, 'No limit']].map(([m, n], i) => `<button class="${i ? 'ghost' : 'go'}" data-a="startmock" data-v="${m}">${n}</button>`).join('')}</div></div>`);
};
ACT.startmock = v => { const used = []; const ids = SLOTS.map(ts => { const l = shuffle(BQ.SCN.filter(s => ts.includes(s.t[0]) && !used.includes(s.id))).sort((a, b) => ((lastS(a.id) || { at: 0 }).at - (lastS(b.id) || { at: 0 }).at) || b.hot - a.hot).slice(0, 3); const s = pick(l); used.push(s.id); return s.id; }); S.mock = { ids, a: {}, i: 0, t0: Date.now(), lim: +v * 60, used: 0 }; save(); SND.jingle('start'); runMock(); };
function mockTime() { const m = S.mock, now = Date.now(); const d = (now - (m.last || now)) / 1000; if (d > 0 && d < 5) m.used += d; m.last = now; const el = $('mclock'); if (el) { const l = m.lim - m.used; el.textContent = m.lim ? mmss(l) + ' left' : mmss(m.used); el.classList.toggle('low', !!m.lim && l < 600); } if (m.lim && m.used >= m.lim) { toast('Time is up. Your answers were handed in.'); ACT.handin(true); } else if (Math.round(m.used) % 10 === 0) save(); }
function runMock() {
 const m = S.mock; X = { mock: true }; m.last = Date.now(); clearInterval(mockTick); mockTick = setInterval(() => { if (!S.mock || !X || !X.mock) return clearInterval(mockTick); mockTime(); }, 1000); SND.play('study');
 const s = SCN[m.ids[m.i]]; app(`<div class="mocktop"><b>Mock exam</b><span id="mclock"></span><button class="ghost sm" data-a="pausemock">Save and leave</button></div><div class="seg">${m.ids.map((id, i) => { const n = SCN[id].parts.filter(p => ((m.a[id] || {})[p.l] || '').trim()).length; return `<button data-a="mockq" data-v="${i}" aria-pressed="${i === m.i}">Q${i + 1} <small>${n}/${SCN[id].parts.length}</small></button>`; }).join('')}</div><div class="panel exam"><h2>Question ${m.i + 1} <small>(8 marks)</small></h2><p class="story">${esc(s.sc)}</p>${partsHtml(s, m.a[s.id] || {}, true)}<div class="row">${m.i < 4 ? `<button class="go" data-a="mockq" data-v="${m.i + 1}">Next question</button>` : ''}<button class="${m.i < 4 ? 'ghost' : 'go'}" data-a="handin">Hand in</button></div></div>`); mockTime(); document.querySelectorAll('[data-ans]').forEach(ansInput);
}
ACT.mockq = v => { S.mock.i = +v; save(); runMock(); scrollTo(0, 0); };
ACT.pausemock = () => { clearInterval(mockTick); X = null; save(); go('home'); };
ACT.handin = force => { const m = S.mock; if (!m) return; const empty = m.ids.reduce((a, id) => a + SCN[id].parts.filter(p => !((m.a[id] || {})[p.l] || '').trim()).length, 0); if (force !== true && !confirm((empty ? plural(empty, 'part') + ' still empty. ' : '') + 'Hand in the paper now?')) return; clearInterval(mockTick);
 const res = {}; m.ids.forEach(id => res[id] = markAll(SCN[id], m.a[id] || {})); X = { res, ans: m.a, ids: m.ids, ai: {}, st: null }; const at = Date.now(); S.mocks.push({ at, ids: m.ids, used: Math.round(m.used), s: 0, q: [], a: m.a }); if (S.mocks.length > 8) S.mocks.shift(); X.m = S.mocks[S.mocks.length - 1];
 m.ids.forEach(id => { (S.scn[id] || (S.scn[id] = [])).push({ at, s: 0, p: {}, mock: 1 }); }); S.mock = null; saveMockRes(); dayLog().q += 5; addXp(80 + X.m.s * 6); badges(); SND.play('results'); SND.jingle(X.m.s >= 20 ? 'victory' : 'gameover'); drawMockRes(); scrollTo(0, 0); if (AI.C.on && AI.auto() && !AI.ready()) ACT.aimock(); };
function saveMockRes() { X.m.u = Date.now(); X.m.q = X.ids.map(id => sumS(SCN[id], X.res[id], X.ai[id])); X.m.s = X.m.q.reduce((a, b) => a + b, 0); X.m.ai = X.ai; X.m.f = Object.fromEntries(X.ids.map(id => [id, Object.fromEntries(Object.entries(X.res[id]).map(([l, r]) => [l, r.pts.map(p => p.f)]))])); X.ids.forEach((id, i) => { const l = (S.scn[id] || []).find(a => a.at === X.m.at); if (l) { l.u = X.m.u; l.s = X.m.q[i]; SCN[id].parts.forEach(p => l.p[p.l] = X.ai[id] && X.ai[id][p.l] ? X.ai[id][p.l].score : X.res[id][p.l].score); } }); save(); }
function drawMockRes() {
 const m = X.m, bad = X.ids.map((id, i) => [m.q[i], id]).sort((a, b) => a[0] - b[0])[0];
 app(`${back()}<div class="panel"><div class="rhead"><div><h2>Mock exam result</h2><p class="note">Time used: ${mmss(m.used)}</p></div><div class="big ${PCT(m.s / 40)}">${half(m.s)}<small>/40</small></div></div>${m.s < 16 ? '<p class="warn">Under 40% in the real final fails the module, whatever your other marks are. Start with your weakest question below.</p>' : ''}<div class="qbars">${X.ids.map((id, i) => `<a href="#mq${i}"><span>Q${i + 1} L${SCN[id].t[0]}</span><span class="mbar"><i style="width:${m.q[i] / 8 * 100}%"></i></span><b>${half(m.q[i])}/8</b></a>`).join('')}</div>${aiBar(X.st, 'aimock')}<div class="row"><button class="go" data-a="go" data-v="topic:${SCN[bad[1]].t[0]}">Review L${SCN[bad[1]].t[0]}, your weakest</button><button class="ghost" data-a="go" data-v="mock">New mock</button></div></div>
 ${X.ids.map((id, i) => `<div class="panel" id="mq${i}"><h2>Q${i + 1}. ${esc(SCN[id].title)} <small>${half(m.q[i])}/8</small></h2><details><summary>Show the scenario</summary><p class="story">${esc(SCN[id].sc)}</p></details>${SCN[id].parts.map(p => partResult(SCN[id], p, (X.ans[id] || {})[p.l], X.res[id][p.l], X.ai[id] && X.ai[id][p.l], id)).join('')}</div>`).join('')}`);
}
ACT.aimock = async () => { const x = X, why = AI.ready(); if (why) { x.st = { err: why }; return drawMockRes(); } if (x.st && x.st.busy) return; x.halt = false; let only = false; const draw = () => { if (X === x) { const y = scrollY; drawMockRes(); scrollTo(0, y); } };
 for (let i = 0; i < x.ids.length; i++) { const id = x.ids[i]; x.st = { busy: true, msg: 'question ' + (i + 1) + ' of 5' }; draw(); try { const o = await aiFor(SCN[id], x.ans[id] || {}, x.res[id]); x.ai[id] = o.ai; only = only || o.only; if (X === x) saveMockRes(); } catch (e) { x.st = { err: e.message + (i ? ' Questions before this one keep their AI marks.' : '') }; return draw(); } if (x.halt) break; }
 x.st = { ok: true, only }; badges(); draw(); };
VIEWS.mocks = () => { app(`${back()}<h2 class="sec">Past mock exams</h2>${S.mocks.length ? `<div class="slist">${S.mocks.map((m, i) => `<button class="sitem" data-a="openmock" data-v="${i}"><b>${half(m.s)}/40</b><span>${new Date(m.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${mmss(m.used)}</span><span class="sm">${m.q.map((q, j) => `L${SCN[m.ids[j]].t[0]} ${half(q)}`).join(' · ')}</span></button>`).reverse().join('')}</div>` : '<div class="panel">No mock exams yet. <button class="lnk" data-a="go" data-v="mock">Start one</button></div>'}`); };
ACT.openmock = i => {
 const m = S.mocks[+i], res = {}; m.ids.forEach(id => { res[id] = markAll(SCN[id], m.a[id] || {}); const f = m.f && m.f[id];
  if (f) SCN[id].parts.forEach(p => { const r = res[id][p.l]; if (f[p.l] && f[p.l].some((v, j) => r.pts[j] && r.pts[j].f !== v)) { r.pts.forEach((x, j) => { x.f = f[p.l][j]; x.got = x.m * x.f; }); r.score = Math.min(p.m, Math.round(r.pts.reduce((a, x) => a + x.got, 0) * 2 + 1e-6) / 2); } }); });
 X = { res, ans: m.a, ids: m.ids, ai: m.ai || {}, m, st: m.ai && Object.keys(m.ai).length ? { ok: true } : null }; drawMockRes(); scrollTo(0, 0); };
