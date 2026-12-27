/* node tools/icons.js <папка lucide-static> [име ...] — добавя икони в js/ui/icons.js (Lucide, лиценз ISC) */
const fs = require('fs'), path = require('path'), [dir, ...names] = process.argv.slice(2), out = path.join(__dirname, '../../docs/избори/js/ui/icons.js');
let cur = {}; if (fs.existsSync(out)) cur = JSON.parse(fs.readFileSync(out, 'utf8').match(/G\.ICONS = (\{[\s\S]*\});/)[1]);
for (const n of names) { const f = path.join(dir, 'icons', n + '.svg'); if (!fs.existsSync(f)) { console.error('няма икона', n); continue; }
  cur[n] = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[\s\S]*?>/, '').replace('</svg>', '').replace(/\s*\n\s*/g, '').trim(); }
const ks = Object.keys(cur).sort();
fs.writeFileSync(out, '/* Икони: Lucide (lucide.dev), лиценз ISC. Прави се с tools/icons.js */\nG.ICONS = {\n' + ks.map(k => JSON.stringify(k) + ': ' + JSON.stringify(cur[k])).join(',\n') + '\n};\n'); console.log(ks.length + ' икони');
