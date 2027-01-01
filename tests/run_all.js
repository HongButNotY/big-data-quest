/* Run every check at the same time:  node tests/run_all.js  */
const { execFile } = require('child_process'), path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..'), jobs = [['mcqcheck.js', '1'], ['marktest.js'], ['student.js'], ['plantest.js'], ['synctest.js'], ['filtertest.js'], ['../tools/make_cache.js', '--check']].map(([f, ...a]) => [f, [path.join(__dirname, f), ...a]]);
for (const d of ['js', 'data']) for (const f of fs.readdirSync(path.join(root, d))) jobs.push(['syntax ' + f, ['--check', path.join(root, d, f)]]);
let i = 0, bad = 0; const next = () => { const j = jobs[i++]; if (!j) return; return new Promise(r => execFile(process.execPath, j[1], { maxBuffer: 1e7 }, (e, o, x) => { if (e) { bad++; process.exitCode = 1; } if (e || !j[0].startsWith('syntax')) console.log('\n===== ' + j[0] + (e ? ' FAILED' : '') + '\n' + (o + x).trim().split('\n').slice(-14).join('\n')); r(); })).then(next); };
Promise.all([next(), next(), next(), next()]).then(() => console.log('\n' + jobs.length + ' jobs, ' + bad + ' with errors. Read the results above too.'));
