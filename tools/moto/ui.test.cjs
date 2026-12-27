// Проверка в истински браузър (Playwright): менюта, два джойпада, пауза, финал, рекорд.
// Пускане: (cd docs && python3 -m http.server 8000) &  node tools/moto/ui.test.cjs
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 480 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(() => { localStorage.setItem('d4-consent', 'denied'); const mk = i => ({ index: i, id: 'pad' + i, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.P = [mk(0), mk(1)]; navigator.getGamepads = () => window.P; });
  await p.goto(`${process.env.URL || 'http://127.0.0.1:8000/moto'}/?test&lang=bg&q=low&track=cherno`); await p.waitForFunction('window.gameReady', null, { timeout: 90000 });
  // отделяме логиката от рисуването, за да е бързо и без видеокарта
  const st = f => p.evaluate(f), wait = f => p.waitForFunction(f, null, { timeout: 60000 }), press = async (i, k) => { await p.evaluate(([i, k]) => { P[i].buttons[k] = { pressed: true, value: 1 }; }, [i, k]); await p.waitForTimeout(700); await p.evaluate(([i, k]) => { P[i].buttons[k] = { pressed: false, value: 0 }; }, [i, k]); await p.waitForTimeout(700); };
  assert.match(await p.textContent('#pads'), /джойпад 1 и джойпад 2/);
  await press(0, 13); await press(0, 15); assert.equal(await st(() => game.opt.players), 2, 'менюто се управлява с джойпад');
  await p.click('[data-k="laps"][data-v="1"]'); await p.click('[data-k="ai"][data-v="3"]'); await p.click('#go'); await wait('game.mode === "race"');
  assert.equal(await st(() => game.views.length + ':' + game.race.bikes.length), '2:5');
  // всеки джойпад управлява само своя мотор
  const r = await st(() => { P[0].buttons[7] = { pressed: true, value: 1 }; P[1].axes[0] = 0.9; P[1].buttons[6] = { pressed: true, value: 0.5 }; game.step(1 / 60, false); const [a, b] = game.race.bikes.map(x => ({ ...x.in })); P[1].axes[0] = 0; P[1].buttons[6] = { pressed: false, value: 0 }; return { a, b }; });
  assert.ok(r.a.throttle === 1 && r.a.steer === 0 && r.b.throttle === 0 && r.b.brake === 0.5 && r.b.steer < -0.7, JSON.stringify(r));
  await press(1, 9); assert.equal(await st(() => game.mode), 'pause'); await press(0, 0); assert.equal(await st(() => game.mode), 'race');
  // клавиатура: играч 1 с WASD, играч 2 със стрелки
  await st(() => { P.length = 0; }); await p.keyboard.down('KeyW'); await p.keyboard.down('ArrowUp'); await p.keyboard.down('ArrowLeft'); const k = await st(() => { for (let i = 0; i < 20; i++) game.step(1 / 60, false); return game.race.bikes.slice(0, 2).map(x => ({ ...x.in })); });
  assert.ok(k[0].throttle === 1 && k[0].steer === 0 && k[1].throttle === 1 && k[1].steer > 0.8, JSON.stringify(k)); await p.keyboard.up('ArrowLeft');
  // до финала с пълна помощ
  await st(() => { game.race.bikes.slice(0, 2).forEach(x => { x.assist = 2; }); for (let i = 0; i < 170 * 30 && game.mode === 'race'; i++) game.step(1 / 30, false); });
  assert.equal(await st(() => game.mode), 'result'); assert.match(await p.textContent('#rtitle'), /Победи Играч|Играч . е по-напред/); assert.equal(await p.locator('#rtable tbody tr').count(), 5); assert.ok(await st(() => JSON.parse(localStorage['moto.rec']).cherno > 60));
  console.log(await p.textContent('#rtitle'), '|', await p.textContent('#rnote')); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  await p.click('#result [data-do=menu]'); await wait('game.mode === "menu"'); assert.deepEqual(errs, []); console.log('ui: всичко мина'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
