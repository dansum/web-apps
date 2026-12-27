/* Зарежда играта в Node без браузър: взима списъка от index.html, пропуска файловете с /ui/. */
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function load() {
  const root = path.join(__dirname, '../../docs/избори'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const ctx = vm.createContext({ console, Math, JSON, Date, setTimeout: () => 0, clearTimeout: () => 0 }); ctx.globalThis = ctx;
  for (const m of html.matchAll(/<script src="(js\/[^"?]+)[^"]*"/g)) {
    if (m[1].startsWith('js/ui/')) continue;
    const f = path.join(root, m[1]); if (!fs.existsSync(f)) continue;
    vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: m[1] });
  }
  return vm.runInContext('G', ctx);
};
