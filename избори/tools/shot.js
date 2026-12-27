/* node tools/shot.js <скрипт.js> — отваря играта в Chromium. Скриптът изнася async (page, helpers) => {}.
   helpers.size('phone'|'desk'), helpers.shot('име') → PNG в $SHOTS, helpers.errors → грешки от конзолата */
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1280, height: 860 } }), errors = [], out = process.env.SHOTS || '/tmp';
  page.on('pageerror', e => errors.push('pageerror: ' + e.stack.split('\n').slice(0, 3).join(' | '))); page.on('console', m => m.type() === 'error' && errors.push('console: ' + m.text()));
  await page.goto('file://' + path.join(__dirname, '../../docs/избори/index.html')); const h = { errors, size: s => page.setViewportSize(s === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 860 }), shot: async (n, o) => { const f = path.join(out, n + '.png'); await page.screenshot({ path: f, ...o }); console.log(f); } };
  try { await require(path.resolve(process.argv[2]))(page, h); const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) errors.push('хоризонтално плъзгане: ' + w + 'px'); } finally { console.log(errors.length ? 'ГРЕШКИ:\n' + errors.join('\n') : 'без грешки'); await b.close(); } })();
