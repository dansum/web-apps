// Пуска цели състезания без графика и проверява, че физиката и съперниците са в разумни граници.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, buildTrack } from '../../docs/moto/src/tracks.js';
import { Race, DT } from '../../docs/moto/src/race.js';
import { Driver } from '../../docs/moto/src/ai.js';

for (const def of TRACKS) {
  const T = buildTrack(def);
  test(`${def.id}: геометрия`, () => {
    assert.ok(T.len > 3000 && T.len < 5000);
    for (let i = 0; i < T.n; i++) { assert.ok(Math.abs(T.k[i]) < 1 / 20); assert.ok(Math.min(T.extL[i], T.extR[i]) >= 10); }
  });
  for (const level of ['easy', 'mid', 'hard']) test(`${def.id}/${level}: 8 мотора, 2 обиколки`, () => {
    const R = new Race(T, { humans: 0, ai: 8, laps: 2, level });
    let n = 0, off = 0;
    while (R.bikes.some(b => b.done == null) && n < 400 / DT) { R.tick(DT); n++; for (const b of R.bikes) if (Math.abs(b.d) > 8.4) off++; }
    const best = Math.min(...R.bikes.map(b => b.best)), worst = Math.max(...R.bikes.map(b => b.best));
    const falls = R.bikes.reduce((s, b) => s + (b.crashes || 0), 0);
    console.log(def.id, level, 'най-добра', best.toFixed(1), 'най-слаба', worst.toFixed(1), 'идеална', T.par.toFixed(1), 'падания', falls, 'извън', (off / n / 8 * 100).toFixed(1) + '%', 'макс', (Math.max(...R.bikes.map(b => b.top)) * 3.6 | 0), 'км/ч');
    assert.ok(R.bikes.every(b => b.done != null), 'всички финишират');
    assert.ok(falls <= 3 && off / n / 8 < 0.04);
  });
  test(`${def.id}: „пълна помощ“ минава обиколка само на газ`, () => {
    const R = new Race(T, { humans: 1, ai: 0, laps: 1, assists: [2] }), b = R.bikes[0];
    let n = 0;
    while (b.done == null && n++ < 300 / DT) { b.in.throttle = 1; R.tick(DT); }
    console.log(def.id, 'само газ', b.best?.toFixed(1), 'падания', b.crashes || 0);
    assert.ok(b.done != null && !b.crashes);
  });
  test(`${def.id}: без управление мотор на газ не остава на пистата`, () => {
    const R = new Race(T, { humans: 1, ai: 0, laps: 1, assists: [1] }), b = R.bikes[0];
    for (let n = 0; n < 40 / DT; n++) { b.in.throttle = 1; R.tick(DT); }
    assert.ok(b.crashes >= 1);
  });
}

// „Човек“ с клавиши: посоката е само ляво/нищо/дясно, газта и спирачката са вкл./изкл., реакцията закъснява.
for (const def of TRACKS) test(`${def.id}: кара се с клавиатура при стандартна помощ`, () => {
  const T = buildTrack(def), R = new Race(T, { humans: 1, ai: 0, laps: 1, assists: [1] }), b = R.bikes[0], g = new Driver(b, 0.86, 1);
  let st = 0, key = 0, thr = 1, brk = 0, n = 0;
  while (b.done == null && n++ < 260 / DT) {
    if (n % 18 === 0) { g.update(DT * 18, R.bikes); const w = b.in.steer; key = Math.abs(w - st) < 0.12 ? key : w > st ? 1 : -1; if (Math.abs(w) < 0.06) key = 0; thr = b.in.throttle > 0.3 ? 1 : 0; brk = b.in.brake > 0.1 ? 1 : 0; }
    const d = key - st, rate = key === 0 ? 5.5 : 2.9; st += Math.max(-rate * DT, Math.min(rate * DT, d));
    Object.assign(b.in, { steer: st, throttle: thr, brake: brk }); R.tick(DT);
  }
  console.log(def.id, 'клавиатура', b.best?.toFixed(1), 'падания', b.crashes || 0);
  assert.ok(b.done != null && (b.crashes || 0) <= 2);
});

test('жироскоп: завъртане като волан, независимо от изправеността и страната', async () => {
  const { rollFrom } = await import('../../docs/moto/src/touch.js'), D = 180 / Math.PI, near = (a, b) => assert.ok(Math.abs(a * D - b) < 0.01, `${a * D} ≠ ${b}`);
  // Строим ъглите от матрица: телефон с наклон назад p и завъртян като волан на r надясно, екран на ъгъл a
  for (const a of [0, 90, 270]) for (const p of [30, 55, 80]) for (const r of [-30, 0, 20]) {
    const P = p / D, R = r / D, A = a / D, right = -Math.sin(R), up = Math.cos(R) * Math.sin(P), z = Math.cos(R) * Math.cos(P);
    const x = right * Math.cos(A) + up * Math.sin(A), y = -right * Math.sin(A) + up * Math.cos(A);   // „нагоре“ в осите на устройството
    const beta = Math.asin(y) * D, gamma = Math.atan2(-x, z) * D; near(rollFrom(beta, gamma, a), r);
  }
});
