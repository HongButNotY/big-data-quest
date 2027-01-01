/* Makes sw.js from sw.template.js. Run after every change to the site:  node tools/make_cache.js
   With --check it only tells you whether sw.js is up to date. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..');
const files = ['index.html', ...['css', 'data', 'js'].flatMap(d => fs.readdirSync(path.join(root, d)).sort().map(f => d + '/' + f))];
const tpl = fs.readFileSync(path.join(root, 'sw.template.js'), 'utf8'), h = crypto.createHash('sha256').update(tpl);
files.forEach(f => h.update(f).update(fs.readFileSync(path.join(root, f))));
const out = tpl.replace('__VERSION__', h.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(['./', ...files])), p = path.join(root, 'sw.js');
if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === out; console.log(ok ? 'sw.js is up to date' : 'sw.js is OLD. Run: node tools/make_cache.js'); process.exitCode = ok ? 0 : 1; }
else { fs.writeFileSync(p, out); console.log('sw.js made for ' + files.length + ' files'); }
