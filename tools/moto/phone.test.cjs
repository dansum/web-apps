// Телефонен режим: копчета, плъзгане на палеца, жироскоп, липсващ жироскоп.
const { chromium, devices } = require('playwright'), assert = require('node:assert/strict'), out = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [], url = `${process.env.URL || 'http://127.0.0.1:8000/moto'}/?test&lang=bg&track=cherno`;
  const c = await b.newContext({ ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 }), p = await c.newPage(); await p.addInitScript(() => localStorage.setItem('d4-consent', 'denied')); p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url); await p.waitForFunction('window.gameReady', null, { timeout: 90000 }); const st = (f, a) => p.evaluate(f, a), race = () => p.waitForFunction('game.mode === "race" && document.querySelector(".touch")', null, { timeout: 60000 });
  assert.equal(await st(() => game.opt.dev0 + game.opt.q), 'touchlow'); if (out) await p.screenshot({ path: out + '-menu.png' });
  // без данни от сензора играта сама връща копчетата
  await p.tap('[data-v=tilt]'); await p.waitForFunction('game.opt.dev0 === "touch"', null, { timeout: 15000 }); await p.waitForTimeout(1200); assert.match(await p.textContent('#pads'), /Жироскопът/);
  await p.tap('#go'); await race();
  const ev = (t, k, id) => st(([t, k, id]) => { const q = document.querySelector(`[data-t=${k}]`), r = q.getBoundingClientRect(); q.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })); }, [t, k, id]);
  const inp = () => st(() => { for (let i = 0; i < 30; i++) game.step(1 / 60, false); return { ...game.race.bikes[0].in }; });
  await ev('pointerdown', 'gas', 1); await ev('pointerdown', 'left', 2); let r = await inp(); assert.ok(r.throttle === 1 && r.steer === 1 && !r.brake, JSON.stringify(r)); if (out) await p.screenshot({ path: out + '-buttons.png' });
  await ev('pointermove', 'right', 2); r = await inp(); assert.ok(r.steer < -0.9 && r.throttle === 1, JSON.stringify(r));
  await ev('pointerup', 'right', 2); await ev('pointerup', 'gas', 1); await ev('pointerdown', 'brake', 3); r = await inp(); assert.ok(r.steer === 0 && r.throttle === 0 && r.brake === 1, JSON.stringify(r)); await ev('pointerup', 'brake', 3);
  await p.tap('[data-t=pause]'); assert.equal(await st(() => game.mode), 'pause'); await p.tap('#pause [data-do=menu]'); await p.waitForFunction('game.mode === "menu"');
  // жироскоп с автоматичен газ
  await c.grantPermissions(['accelerometer', 'gyroscope', 'magnetometer']);
  await st(() => { window.tiltTo = (b, g) => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b, gamma: g })); window.T = setInterval(() => tiltTo(...(window.pose || [0, -60])), 40); Object.defineProperty(screen.orientation, 'angle', { value: 90, configurable: true }); });
  await p.tap('[data-v=tilt]'); await p.waitForFunction('game.input.tilt.live'); assert.equal(await p.textContent('#pads'), 'Дръж телефона легнал и го върти като волан.'); await p.tap('[data-k=gas][data-v="1"]'); await p.tap('#go'); await race(); assert.equal(await st(() => game.opt.dev0), 'tilt');
  assert.equal(await p.locator('[data-t=gas]').count(), 0); await st(() => tiltTo(0, -60)); r = await inp(); assert.ok(Math.abs(r.steer) < 0.05 && r.throttle === 1, JSON.stringify(r));
  await st(() => { window.pose = [20, -60]; tiltTo(20, -60); }); r = await inp(); const s1 = r.steer; await st(() => { window.pose = [-20, -60]; tiltTo(-20, -60); }); r = await inp(); assert.ok(s1 * r.steer < 0 && Math.abs(s1) > 0.5, `${s1} ${r.steer}`);
  if (out) { await p.screenshot({ path: out + '-tilt.png' }); }
  assert.ok(await st(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepEqual(errs, []); console.log('телефон: всичко мина; наклон', s1.toFixed(2), r.steer.toFixed(2)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
