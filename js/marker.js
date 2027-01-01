/* Automatic marking for written answers. No internet, no AI: it looks for the ideas in the marking scheme.
   How the marking keys work is explained at the top of data/scenarios_a.js. */
(function (root) {
"use strict";
const JOIN = [
 [/hadoop distributed file ?system/g,'hdfs'],[/yet another resource negotiator/g,'yarn'],[/\bname ?nodes?\b/g,'namenode'],[/\bdata ?nodes?\b/g,'datanode'],
 [/\bregion ?servers?\b/g,'regionserver'],[/\bh ?masters?\b/g,'hmaster'],[/\bzoo ?keepers?\b/g,'zookeeper'],[/\bmem ?stores?\b/g,'memstore'],[/\bh ?files?\b/g,'hfile'],
 [/\bwrite ?ahead ?logs?\b/g,'wal'],[/\bmap ?reduce\b/g,'mapreduce'],[/\bresource ?managers?\b/g,'resourcemanager'],[/\bnode ?managers?\b/g,'nodemanager'],[/\bapplication ?masters?\b/g,'applicationmaster'],
 [/\brow ?keys?\b/g,'row key'],[/\bkeyvalues?\b/g,'key value'],[/\bcolumnfamil(y|ies)\b/g,'column family'],[/\bcolumn families\b/g,'column family'],[/\bdataflow\b/g,'data flow'],[/\bclustermanagers?\b/g,'cluster manager'],
 [/\bsemi ?structured\b/g,'semistructured'],[/\b(un|non) ?structured\b/g,'unstructured'],[/\brealtime\b/g,'real time'],[/\bx ?rays?\b/g,'xray'],
 [/\bover ?fit/g,'overfit'],[/\bunder ?fit/g,'underfit'],[/\bover ?sampl/g,'oversampl'],[/\bunder ?sampl/g,'undersampl'],[/\bhot ?spot/g,'hotspot'],[/\bheart ?beat/g,'heartbeat'],[/\btime ?stamp/g,'timestamp'],
 [/\bmeta ?data\b/g,'metadata'],[/\bdata ?base/g,'database'],[/\bmongo ?db\b/g,'mongodb'],[/\breduce by key\b/g,'reducebykey'],[/\bwide ?column\b/g,'wide column'],[/\bun ?supervised\b/g,'unsupervised'],
 [/\btrue positives?\b/g,'tp'],[/\btrue negatives?\b/g,'tn'],[/\bfalse positives?\b/g,'fp'],[/\bfalse negatives?\b/g,'fn'],[/\bml\b/g,'machine learning'],[/\brdds\b/g,'rdd'],[/\bdags\b/g,'dag'],
 [/\bpre ?split/g,'presplit'],[/\bre ?assign/g,'reassign'],[/\bre ?train/g,'retrain'],[/\bre ?comput/g,'recomput'],[/\bre ?replic/g,'rereplic'],[/\bper ?cent\b/g,'%'],
 [/\bwon ?t\b/g,'will not'],[/\bcan ?t\b/g,'cannot'],[/\bcan not\b/g,'cannot'],[/\b(do|does|did|is|are|was|were|should|would|could|has|have)n ?t\b/g,'$1 not'],[/\banalyz/g,'analys'],[/\bcentre\b/g,'center'],[/\borganiz/g,'organis'],[/\bbehavior/g,'behaviour'],[/\bcopies\b/g,'copy'],[/\bcopied\b/g,'copy'],[/\bcop\b/g,'copy']
];
function norm(s) {
 s = String(s || '').toLowerCase().replace(/[\u2018\u2019'`]/g, '').replace(/[\u00d7]/g, ' x ').replace(/[\u2010-\u2015\-_]/g, ' ');
 s = s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(\d)\s+%/g, '$1%').replace(/[^a-z0-9.%#]+/g, ' ').replace(/#/g, ' ');
 s = s.replace(/\.(?!\d)/g, ' ').replace(/(^|[^\d])\.(?=\d)/g, '$1 0.').replace(/\s+/g, ' ').trim();
 for (const [a, b] of JOIN) s = s.replace(a, b);
 return s.replace(/(\d)\s+%/g, '$1%').replace(/\s+/g, ' ').trim();
}
const toks = s => norm(s).match(/\d+(?:\.\d+)?%?|[a-z][a-z0-9]*/g) || [];
const isNum = t => /^\d/.test(t);
function dist(a, b, max) { /* edit distance that also counts swapped letters as one mistake */
 if (Math.abs(a.length - b.length) > max) return max + 1;
 const d = [];
 for (let i = 0; i <= a.length; i++) { d[i] = [i]; for (let j = 1; j <= b.length; j++) d[i][j] = i ? 0 : j; }
 for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
  const c = a[i - 1] === b[j - 1] ? 0 : 1;
  d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
  if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
 }
 return d[a.length][b.length];
}
function wordHit(stem, t) {
 if (isNum(stem)) return isNum(t) && parseFloat(stem) === parseFloat(t) && (!stem.endsWith('%') || t.endsWith('%'));
 if (isNum(t)) return false;
 if (stem.length <= 3) return t === stem || t === stem + 's';
 if (t.startsWith(stem)) return true;
 if (stem.endsWith('y') && t.startsWith(stem.slice(0, -1) + 'ies')) return true;
 if (stem.length < 6 || t[0] !== stem[0]) return false;
 const max = stem.length >= 10 ? 2 : 1;
 return dist(stem, t, max) <= max || dist(stem, t.slice(0, stem.length), max) <= max;
}
function seqHit(words, T, exact) { /* words in order, close together; returns matched positions or null */
 for (let i = 0; i < T.length; i++) {
  const ok = exact ? T[i] === words[0] : wordHit(words[0], T[i]); if (!ok) continue;
  const pos = [i]; let p = i, good = true;
  for (let w = 1; w < words.length; w++) {
   let f = -1; const lim = exact ? p + 1 : p + 4;
   for (let j = p + 1; j <= lim && j < T.length; j++) if (exact ? T[j] === words[w] : wordHit(words[w], T[j])) { f = j; break; }
   if (f < 0) { good = false; break; } pos.push(f); p = f;
  }
  if (good) return pos;
 }
 return null;
}
function altHit(alt, T, raw) {
 alt = alt.trim(); if (!alt) return null;
 if (alt === '#') return raw && raw.includes('#') ? [] : null;
 if (alt.includes('&')) { let all = []; for (const a of alt.split('&')) { if (!a.trim()) continue; const h = altHit(a, T, raw); if (!h) return null; all = all.concat(h); } return all; }
 if (alt[0] === '#') { const [v, tol] = alt.slice(1).split('~').map(Number); const i = T.findIndex(t => isNum(t) && Math.abs(parseFloat(t) - v) <= (tol || 0.0001)); return i < 0 ? null : [i]; }
 if (alt[0] === '=') {
  let n = 1, a = alt.slice(1); const m = a.match(/\*(\d+)$/); if (m) { n = +m[1]; a = a.slice(0, -m[0].length); }
  const w = toks(a); let from = 0, all = [];
  for (let k = 0; k < n; k++) { const h = seqHit(w, T.slice(from), true); if (!h) return null; all = all.concat(h.map(x => x + from)); from += h[h.length - 1] + 1; }
  return all;
 }
 const w = toks(alt); return w.length ? seqHit(w, T, false) : null;
}
function groupHit(g, T, raw) { for (const a of g.split('|')) { const h = altHit(a, T, raw); if (h) return h; } return null; }

/* "Precision = 60%": keep each number with its own metric, so swapped answers do not score. */
const METRIC = ['accura', 'precis', 'recall'];
function metricWindow(T, which) {
 const at = []; T.forEach((t, i) => { const m = METRIC.find(x => wordHit(x, t)); if (m) at.push([i, m]); });
 let f = 0, b = 0; at.forEach(([i]) => { if (T[i + 1] && isNum(T[i + 1])) f++; if (i && isNum(T[i - 1])) b++; });
 let out = [];
 at.forEach(([i, m], k) => { if (m !== which) return;
  const next = at.slice(k + 1).find(x => x[1] !== which), prev = at.slice(0, k).reverse().find(x => x[1] !== which);
  out = out.concat(b > f ? T.slice(prev ? prev[0] + 1 : 0, i + 1) : T.slice(i, next ? next[0] : T.length)); });
 return out;
}
/* "The NameNode stores the blocks and the DataNode keeps the metadata": when a question compares things,
   each fact must sit next to the right name. own(): which name does each word belong to? */
const SETS = [['namenode', 'datanode'], ['resourcemanager', 'nodemanager'], ['hmaster', 'regionserver', 'zookeeper'], ['hdfs', 'hbase'], ['hive', 'impala', 'pig', 'pig latin', 'hiveql', 'hbase'], ['lambda', 'kappa'], ['batch', 'stream'], ['narrow', 'wide'], ['driver', 'executor', 'yarn'], ['analyst', 'scientist'], ['hdfs', 'yarn', 'mapreduce']];
const ENT = [...new Set(SETS.flat().concat(['cassandra', 'wal', 'memstore']))];
const names = g => g.split('|').map(a => a.replace(/^=/, '')).filter(a => ENT.includes(a));
const isEnt = g => names(g).length > 0;
const contrast = E => E.length > 1 && SETS.some(S => E.every(g => names(g).some(n => S.includes(n))));
const entAt = (g, T, i) => g.split('|').some(a => { const w = toks(a.replace(/^=/, '')); return w.length && w.every((x, j) => T[i + j] && wordHit(x, T[i + j])); });
function owners(T, sid, groups) {
 const at = T.map((_, i) => groups.findIndex(g => entAt(g, T, i))), out = []; let cur = -1;
 for (let i = 0; i < T.length; i++) {
  if ((!i || sid[i] !== sid[i - 1]) && !(i && /^(it|they|this|these|its)$/.test(T[i]))) { for (let j = i; j < T.length && sid[j] === sid[i]; j++) if (at[j] >= 0) { cur = at[j]; break; } }
  if (at[i] >= 0) cur = at[i]; out.push(cur);
 }
 return out;
}
/* A trap is a wrong idea. "does NOT store" and facts about another part do not count. */
function trapHit(k, T, raw) {
 return k.split('|').some(alt => {
  if (alt[0] === '#' || alt[0] === '=') return !!altHit(alt, T, raw);
  const w = toks(alt);
  for (let i = 0; i < T.length; i++) { if (!wordHit(w[0], T[i])) continue; const h = seqHit(w, T.slice(i, i + 12), false); if (!h || h[0] !== 0) continue;
   const span = T.slice(Math.max(0, i - 1), i + h[h.length - 1] + 1);
   if (span.some(t => /^(not|no|never|without|cannot|neither|wrong|instead)$/.test(t))) continue;
   if (span.some(t => ENT.includes(t) && !w.some(x => wordHit(x, t)))) continue;
   return true; }
  return false; });
}
/* Remove long runs copied from the question or the story, so copying earns nothing. */
function copiedMask(T, src) {
 const N = 7, set = new Set(), S = toks(src); for (let i = 0; i + N <= S.length; i++) set.add(S.slice(i, i + N).join(' '));
 const kill = new Array(T.length).fill(false);
 for (let i = 0; i + N <= T.length; i++) if (set.has(T.slice(i, i + N).join(' '))) for (let j = i; j < i + N; j++) kill[j] = true;
 return kill;
}
const NEEDTEXT = { Explain: 1, Compare: 1, Differentiate: 1, Discuss: 1, Evaluate: 1, Justify: 1, Recommend: 1, Describe: 1, Propose: 1 };
function mark(part, answer, story) {
 const raw = String(answer || ''), all = [], sidAll = [];
 raw.split(/[\n;!?]+|\.(?=\s|$)/).forEach((x, n) => toks(x).forEach(t => { all.push(t); sidAll.push(n); }));
 const kill = copiedMask(all, part.q + ' ' + (story || '')), T = all.filter((_, i) => !kill[i]), sid = sidAll.filter((_, i) => !kill[i]), copied = kill.filter(Boolean).length;
 const Q = toks(part.q), ents = [...new Set(part.pts.map(p => p[2][0]).filter(isEnt))], own = contrast(ents) ? owners(T, sid, ents) : null;
 let mixed = false;
 const pts = part.pts.map(([m, t, k]) => {
  const metric = METRIC.includes(k[0]) && k[1] && /\d/.test(k[1]);
  const test = W => { let hit = 0, mine = 0; const words = [];
   k.forEach(g => { const h = groupHit(g, W, raw); if (h) { hit++; h.forEach(i => words.push(W[i])); if (!groupHit(g, Q, part.q)) mine++; } });
   return { f: hit === k.length ? 1 : (!metric && mine && hit * 2 >= k.length ? .5 : 0), words }; };
  const e = own && k.length > 1 ? ents.indexOf(k[0]) : -1;
  let r = test(metric ? metricWindow(T, k[0]) : e >= 0 ? T.filter((_, i) => own[i] === e) : T);
  if (e >= 0 && r.f < 1) { const g = test(T); if (g.f === 1) { mixed = true; r = { f: Math.max(r.f, .5), words: g.words }; } }
  return { m, t, got: m * r.f, f: r.f, words: [...new Set(r.words)] };
 });
 const notes = [], words = all.length, need = Math.round(part.m * 6);
 (part.traps || []).forEach(([k, t, i]) => { if (trapHit(k, T, raw)) { if (i !== undefined) mixed = false; notes.push('Check this: ' + t); if (i !== undefined) { pts[i].got = 0; pts[i].f = 0; } } });
 let sum = pts.reduce((a, p) => a + p.got, 0);
 if (mixed) notes.unshift('Some facts are not next to the right name, so they got half. Check that you did not swap them.');
 if (words && NEEDTEXT[part.cmd] && words < need) { if (sum > part.m * .5) sum = part.m * .5; notes.push('Too short for "' + part.cmd + '". A list of words gets at most half. Write full sentences (about ' + need + ' words or more).'); }
 if (copied >= 7) notes.push('Part of your answer is copied from the question. Copied words earn no marks.');
 if (words && part.cmd === 'Compare' && !/\b(both|same|similar|like|share|alike|also)/i.test(raw)) notes.push('"Compare" needs similarities as well as differences. Add one sentence with "Both ...".');
 if (words && part.m >= 2 && (part.cmd === 'Evaluate' || part.cmd === 'Discuss') && !/\b(overall|therefore|recommend|conclu|should|so |because|better|agree|suitable|not ready)/i.test(raw)) notes.push('"' + part.cmd + '" needs a judgement at the end, for example "Overall, ...".');
 if (words && part.cmd === 'Explain' && !/\b(because|so|since|therefore|means|as|which|this|if|when|due|by|but|until|after|before|allows?|causes?|makes?|to)\b/i.test(raw)) notes.push('"Explain" needs a reason. Use "because" or "this means".');
 const score = words ? Math.min(part.m, Math.round(sum * 2 + 1e-6) / 2) : 0;
 return { score, max: part.m, pts, notes, words, unsure: words >= 5 && score < part.m };
}
/* Brain dump: which key points did the free text cover? */
function dump(points, text) { const T = toks(text); return points.map(([t, k]) => ({ t, ok: k.every(g => groupHit(g, T, text)) })); }
const api = { mark, dump, norm, toks, dist };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MARKER = api;
})(typeof window !== 'undefined' ? window : globalThis);
