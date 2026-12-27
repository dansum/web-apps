// Английският в истински браузър: няма останала кирилица, езикът се помни и се сменя.
// Аргумент 0, 1 или 2 пуска само една от трите части (компютър, смяна на езика, телефон).
// Пускане: (cd docs && python3 -m http.server 8000) &  node tools/moto/en.test.cjs
const { chromium, devices } = require('playwright'), assert = require('node:assert/strict'), U = `${process.env.URL || 'http://127.0.0.1:8000/moto'}/`;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const open = async (o, q) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(U + q); await p.waitForFunction('window.gameReady', null, { timeout: 60000 }); return p; };
  const cyr = async (p, w) => assert.deepEqual(await p.evaluate(() => { const out = [], t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (t.nextNode()) { const n = t.currentNode, e = n.parentElement; if (/[А-Яа-я]/.test(n.data) && !e.closest('script,style,[lang=bg]:not(html)')) out.push(n.data.trim()); } for (const e of document.querySelectorAll('[aria-label]')) if (/[А-Яа-я]/.test(e.getAttribute('aria-label')) && e.parentElement.id !== 'menu' && !/Language/.test(e.getAttribute('aria-label'))) out.push(e.getAttribute('aria-label')); return out; }), [], w);
  const shot = (p, n) => process.env.SHOT && p.screenshot({ path: `${process.env.SHOT}-${n}.png` });
  for (const [i, f] of [(async () => { // компютър: меню, състезание, край, смяна на езика
    const p = await open({ viewport: { width: 900, height: 600 }, locale: 'en-GB' }, '?test&q=low&track=cherno'); assert.equal(await p.title(), 'Moto Duel'); await cyr(p, 'меню'); await p.click('#d4c button:not(.y)').catch(() => {}); await shot(p, 'menu');
    await p.click('[data-k="players"][data-v="2"]'); await p.click('[data-k="laps"][data-v="1"]'); await p.click('[data-k="ai"][data-v="3"]'); await cyr(p, 'меню за двама'); await p.click('#go'); await p.waitForFunction('game.mode === "race"', null, { timeout: 40000 });
    await p.evaluate(() => { for (let i = 0; i < 300; i++) game.step(1 / 30, false); }); await cyr(p, 'състезание'); await shot(p, 'race');
    await p.keyboard.down('KeyW'); await p.keyboard.down('ArrowUp');
    await p.evaluate(() => { game.race.bikes.slice(0, 2).forEach(x => { x.assist = 2; }); for (let i = 0; i < 170 * 30 && game.mode === 'race'; i++) { game.step(1 / 30, false); } }); assert.equal(await p.evaluate(() => game.mode), 'result'); assert.match(await p.textContent('#rtitle'), /^Player \d (wins|finished ahead)$/); await cyr(p, 'край'); await shot(p, 'result');
  }), (async () => { // смяна на езика, в малък прозорец заради скоростта
    const p = await open({ viewport: { width: 360, height: 300 }, locale: 'en-GB' }, '?test&q=low&lang=en'); await p.evaluate(() => document.querySelector('#lang [data-l=bg]').click()); await p.waitForFunction('document.documentElement.lang === "bg" && window.gameReady', null, { timeout: 40000 }); assert.equal(await p.textContent('h1'), 'Мото дуел'); assert.ok(!p.url().includes('lang='));
    assert.equal(await p.evaluate(() => localStorage['moto.lang']), 'bg', 'езикът се помни'); // браузърът е на английски, значи изборът е взет от паметта
  }), (async () => { const p = await open({ ...devices['iPhone 13'], deviceScaleFactor: 1, locale: 'bg-BG' }, '?test&q=low&lang=en'); await cyr(p, 'телефон'); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0); await shot(p, 'phone'); await p.evaluate(() => document.querySelector('#go').click()); await p.waitForFunction('game.mode === "race"', null, { timeout: 40000 }); await cyr(p, 'телефон, състезание'); assert.equal(await p.locator('#d4c').isVisible(), false, 'бисквитките не закриват копчетата'); await shot(p, 'phone-race'); })].entries()) if (!process.argv[2] || +process.argv[2] === i) await f();
  assert.deepEqual(errs, []); console.log('английски: всичко мина', process.argv[2] ?? ''); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
