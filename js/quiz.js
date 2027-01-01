/* Multiple-choice modes: study a topic, smart practice, mistakes, battle and marathon. */
"use strict";
const VIEWS = {}, ACT = {}; let Q = null, qTimer = null;
const app = h => { $('app').innerHTML = '<div class="wrap">' + h + '</div>'; };
const back = (t = 'Home', a = 'home', v = '') => `<button class="back" data-a="${a}" data-v="${esc(v)}">← ${esc(t)}</button>`;
const stopTimer = () => { clearInterval(qTimer); qTimer = null; };

const BOSSES = [['Hotspot Hydra', 5], ['The NULL King', 2], ['Heartbeat Reaper', 4], ['Overfit Ogre', 10]];
function startQuiz(mode, ids, o = {}) {
 stopTimer(); if (!ids.length) { toast('Nothing to practise here yet.'); return go('home'); }
 Q = Object.assign({ mode, ids, i: 0, ok: 0, log: [], combo: 0, phase: 'ask' }, o); Q.sureOn = S.sure && !Q.time; SND.play(mode === 'battle' ? 'battle' : mode === 'marathon' ? 'marathon' : 'study'); showQ();
}
function showQ() {
 const q = MCQ[Q.ids[Q.i]]; Q.opts = shuffle([q.a, ...q.w]); Q.sel = -1; Q.phase = 'ask'; Q.left = Q.time ? (typeof Q.time === 'function' ? Q.time() : Q.time) : 0; Q.full = Q.left; drawQ();
 stopTimer(); if (Q.time) qTimer = setInterval(() => { Q.left -= .1; const b = $('tbar'); if (b) b.style.width = clamp(Q.left / Q.full * 100, 0, 100) + '%'; if (Q.left <= 3 && Q.left > 0 && Math.abs(Q.left % 1) < .1) SND.fxPlay('tick'); if (Q.left <= 0) choose(-1); }, 100);
}
const heart = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.8 12 21 12 21z" fill="${on ? '#ff4d2e' : 'none'}" stroke="#ff4d2e" stroke-width="2"/></svg>`;
function drawQ() {
 const q = MCQ[Q.ids[Q.i]], done = Q.phase === 'done', x = S.q[q.id];
 const top = Q.mode === 'battle' ? `<div class="vs"><div><b>You</b><div class="hearts" role="img" aria-label="${Q.hp} of 5 hearts left">${[1, 2, 3, 4, 5].map(i => heart(i <= Q.hp)).join('')}</div></div><div class="bosshp"><b>${esc(Q.boss)}</b><div class="mbar boss" role="img" aria-label="Boss health ${Q.bhp} of ${Q.bmax}"><i style="width:${Q.bhp / Q.bmax * 100}%"></i></div></div></div>`
  : Q.mode === 'marathon' ? `<div class="ghud"><div class="hearts" role="img" aria-label="${Q.hp} of 3 hearts left">${[1, 2, 3].map(i => heart(i <= Q.hp)).join('')}</div><b>Score ${Q.ok}</b><span class="note">Best ${S.best.mara}</span></div>`
   : `<div class="ghud"><b>${esc(Q.title || '')}</b><span class="note">Question ${Q.i + 1} of ${Q.ids.length} · ${Q.ok} right</span></div><div class="prog"><i style="width:${(Q.i + (done ? 1 : 0)) / Q.ids.length * 100}%"></i></div>`;
 const opts = Q.opts.map((o, i) => { let c = ''; if (done) c = o === q.a ? ' right' : i === Q.sel ? ' wrong' : ''; else if (i === Q.sel) c = ' pick'; return `<button class="opt${c}" data-a="opt" data-v="${i}" ${done ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${esc(o)}</span></button>`; }).join('');
 let foot = '';
 if (Q.phase === 'sure') foot = `<div class="sure" role="group" aria-label="How sure are you?"><b>How sure are you?</b><button class="go green" data-a="sure" data-v="1">I'm sure <kbd>S</kbd></button><button class="ghost" data-a="sure" data-v="0">I'm guessing <kbd>G</kbd></button></div>`;
 if (done) { const ok = Q.last.ok, hc = !ok && Q.last.sure;
  foot = `<div class="lore ${ok ? '' : 'bad'}" role="status"><strong>${ok ? pick(['Correct', 'Yes, that is right', 'Right']) : Q.sel < 0 ? 'Time is up' : 'Not this one'}</strong>${ok ? '' : `<p>The answer is <b>${esc(q.a)}</b>.</p>`}<p>${esc(q.e)}</p>${hc ? '<p class="hc">You were sure, so this one is worth remembering. It will come back soon.</p>' : ''}<small>${slides(q.s, q.t)} · L${q.t} ${esc(T[q.t].short)}</small></div><div class="row"><button class="go" id="next" data-a="next">${Q.over || (Q.i + 1 >= Q.ids.length && Q.mode !== 'marathon') ? 'See result' : 'Next'}</button></div>`; }
 app(`${back('Stop', 'quit')}<div class="panel qcard${done && !Q.last.ok ? ' shake' : ''}">${top}${Q.time && !done ? '<div class="timer"><i id="tbar"></i></div>' : ''}<div><span class="tag${T[q.t].tier === 'vital' ? ' ip' : ''}">L${q.t} ${esc(T[q.t].short)}</span> <span class="tag">${['', 'Easy', 'Medium', 'Hard'][q.d]}</span>${x && x.w && !done ? ' <span class="tag">Missed before</span>' : ''}</div><p class="qtext">${esc(q.q)}</p><div class="opts">${opts}</div>${foot}</div>`);
 const n = $('next'); if (n) n.focus({ preventScroll: false });
}
ACT.opt = v => { if (!Q || Q.phase === 'done') return; Q.sel = +v; if (Q.sureOn) { Q.phase = 'sure'; SND.fxPlay('click'); drawQ(); const b = document.querySelector('.sure .go'); if (b) b.scrollIntoView({ block: 'nearest' }); } else choose(+v); };
ACT.sure = v => { if (Q && Q.phase === 'sure') choose(Q.sel, v === '1'); };
function choose(i, sure) {
 stopTimer(); const q = MCQ[Q.ids[Q.i]], ok = i >= 0 && Q.opts[i] === q.a; Q.sel = i; Q.phase = 'done'; Q.last = { ok, sure }; Q.log.push({ id: q.id, ok, sure });
 answered(q.id, ok, sure); SND.fxPlay(ok ? 'right' : 'wrong');
 if (ok) { Q.ok++; Q.combo++; addXp(6 + q.d * 2 + Math.min(Q.combo, 5)); } else Q.combo = 0;
 if (Q.mode === 'battle') { if (ok) Q.bhp = Math.max(0, Q.bhp - (Q.combo >= 3 ? 2 : 1)); else { Q.hp--; SND.fxPlay('hurt'); } SND.setIntensity(Q.hp <= 2 ? 3 : 2); if (!Q.bhp || !Q.hp) Q.over = true; }
 if (Q.mode === 'marathon') { if (!ok) Q.hp--; if (!Q.hp) Q.over = true; SND.setIntensity(Math.min(3, Math.floor(Q.ok / 8) + 1)); }
 badges(); drawQ();
}
ACT.next = () => { if (!Q || Q.phase !== 'done') return; if (Q.over) return endQuiz(); Q.i++; if (Q.i >= Q.ids.length) { if (Q.mode === 'marathon' || Q.mode === 'battle') Q.ids = Q.ids.concat(smartPick(20, Q.topics)); else return endQuiz(); } showQ(); };
ACT.quit = () => { stopTimer(); if (Q && Q.log.length) return endQuiz(); Q = null; go('home'); };
function endQuiz() {
 stopTimer(); const n = Q.log.length, bad = Q.log.filter(x => !x.ok), sureBad = bad.filter(x => x.sure), guessOk = Q.log.filter(x => x.ok && x.sure === false); let h = '', big = `${Q.ok}/${n}`;
 if (Q.mode === 'battle') { const win = !Q.bhp; if (win) { S.best.battle++; addXp(60); SND.victoryRand(); } else SND.defeatRand(); h = `<h2>${win ? esc(Q.boss) + ' is beaten' : Q.hp ? 'You left the battle' : esc(Q.boss) + ' wins this time'}</h2>`; }
 else if (Q.mode === 'marathon') { const rec = Q.ok > S.best.mara; if (rec) S.best.mara = Q.ok; h = `<h2>${rec ? 'New best score' : 'Marathon over'}</h2>`; big = Q.ok; SND.jingle(rec ? 'victory' : 'gameover'); }
 else { h = `<h2>${n && Q.ok / n >= .8 ? 'Strong work' : Q.ok / n >= .5 ? 'Good progress' : 'These need another look'}</h2>`; SND.jingle(Q.ok / n >= .5 ? 'mastered' : 'gameover'); }
 save(); badges(); SND.play('results'); const t = Q.topics && Q.topics.length === 1 ? Q.topics[0] : null, sc = t && scnFor(t).length;
 app(`${back()}<div class="panel">${h}<div class="big">${big}</div>${sureBad.length ? `<p><b>${plural(sureBad.length, 'answer')} you were sure about ${sureBad.length === 1 ? 'was' : 'were'} wrong.</b> Read ${sureBad.length === 1 ? 'it' : 'these'} first: correcting a confident mistake is one of the fastest ways to learn.</p>` : ''}${guessOk.length ? `<p class="note">${plural(guessOk.length, 'right answer')} ${guessOk.length === 1 ? 'was a guess' : 'were guesses'}, so ${guessOk.length === 1 ? 'it' : 'they'} will come back.</p>` : ''}
 <div class="row">${sc ? `<button class="go" data-a="go" data-v="scn:${t}">Now a scenario question</button>` : ''}${bad.length ? `<button class="go alt" data-a="redo">Try the missed ones again</button>` : ''}<button class="ghost" data-a="go" data-v="${t ? 'study:' + t : 'smart'}">${t ? '10 more on L' + t : 'Another mixed set'}</button></div>
 ${bad.length ? `<h3>To review</h3><ul class="review">${sureBad.concat(bad.filter(x => !x.sure)).map(x => { const q = MCQ[x.id]; return `<li><b>${esc(q.q)}</b><br>${esc(q.a)}<br><span class="note">${esc(q.e)} (${esc(q.s)})</span></li>`; }).join('')}</ul>` : ''}</div>`);
 Q.missed = bad.map(x => x.id);
}
ACT.redo = () => startQuiz('redo', shuffle(Q.missed), { title: 'Missed questions', topics: Q.topics });
/* Topic buttons, shown on Home, the scenario list and the mistake bank. */
const topicBar = note => `<div class="tfil" role="group" aria-label="Filter questions by topic"><b>Topics</b><div class="chips"><button class="chip" data-a="tf" data-v="0" aria-pressed="${!TF.length}">All topics</button>${TID.filter(t => Object.values(MCQ).some(q => q.t === t) || scnFor(t).length).map(t => `<button class="chip" data-a="tf" data-v="${t}" aria-pressed="${TF.includes(t)}">L${t} ${esc(T[t].short)}</button>`).join('')}</div>${note ? `<p class="note">${note}</p>` : ''}</div>`;
ACT.tf = v => { toggleTF(+v); const y = scrollY; VIEWS[VIEW[0]](VIEW[1]); scrollTo(0, y); const b = document.querySelector(`[data-a="tf"][data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); };
VIEWS.study = t => startQuiz('study', smartPick(10, [+t]), { title: 'L' + t + ' ' + T[t].name, topics: [+t] });
VIEWS.smart = () => startQuiz('smart', smartPick(10, tfOr()), { title: 'Smart practice' + (TF.length ? ': ' + tfName() : ''), topics: tfOr() });
VIEWS.fixmist = () => startQuiz('mist', mistakes().filter(id => inTF(MCQ[id].t)).slice(0, 12), { title: 'Fix your mistakes' + (TF.length ? ': ' + tfName() : '') });
VIEWS.battle = () => { const b = pick(BOSSES), ts = tfOr([2, 4, 5, 10]); startQuiz('battle', smartPick(25, ts), { hp: 5, bhp: 12, bmax: 12, boss: b[0], time: 25, topics: ts }); SND.setIntensity(1); };
VIEWS.marathon = () => { startQuiz('marathon', smartPick(40, tfOr()), { hp: 3, topics: tfOr(), time: () => Math.max(10, 25 - Math.floor(Q ? Q.ok / 4 : 0)) }); SND.setIntensity(1); };
VIEWS.mistakes = () => {
 const m = mistakes().filter(id => inTF(MCQ[id].t)), lv = q => { const w = S.q[q].w; return w >= 5 ? 5 : w; }, N = ['', 'Slip', 'Shaky', 'Trouble', 'Nemesis', 'Boss']; SND.play('study');
 const sw = Object.entries(S.scn).map(([id, a]) => [id, a[a.length - 1]]).filter(([id, x]) => SCN[id] && x.s < 6 && SCN[id].t.some(inTF)).sort((a, b) => a[1].s - b[1].s);
 app(`${back()}<h2 class="sec">Mistake bank</h2><p class="note">A question leaves this list after you get it right twice in a row. Ones you were sure about come first.</p>${topicBar()}${m.length ? `<div class="row"><button class="go" data-a="go" data-v="fixmist">Practise ${plural(Math.min(12, m.length), 'mistake')}</button></div>` : '<div class="panel">No MCQ mistakes waiting' + (TF.length ? ' for these topics' : '') + '. Do a practice set to find some.</div>'}
 ${sw.length ? `<h3 class="sec">Scenario questions to redo</h3><div class="chips">${sw.map(([id, x]) => `<button class="chip" data-a="go" data-v="q:${id}">${esc(SCN[id].title)} · ${half(x.s)}/8</button>`).join('')}</div>` : ''}
 ${m.length ? `<ul class="bklist">${m.map(id => { const q = MCQ[id], x = S.q[id]; return `<li class="lv${lv(id)}"><div class="bkbadge fl${lv(id)}"><b>${x.w}</b><small>${N[lv(id)]}</small></div><div class="bkbody"><span class="tag">L${q.t} ${esc(T[q.t].short)}</span>${x.h ? ' <span class="tag ip">You were sure</span>' : ''}<p class="bkq">${esc(q.q)}</p><details><summary>Show the answer</summary><p class="bka">${esc(q.a)}</p><p>${esc(q.e)} (${esc(q.s)})</p></details></div></li>`; }).join('')}</ul>` : ''}`);
};
