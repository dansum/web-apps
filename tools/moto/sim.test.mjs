// Пуска цели състезания без графика и проверява, че физиката и съперниците са в разумни граници.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, buildTrack } from '../../docs/moto/src/tracks.js';
import { Race, DT } from '../../docs/moto/src/race.js';
import { Driver } from '../../docs/moto/src/ai.js';
import { Bike, guideProfile, plan } from '../../docs/moto/src/physics.js';

for (const def of TRACKS) {
  const T = buildTrack(def);
  test(`${def.id}: геометрия`, () => {
    assert.ok(T.len > 3000 && T.len < 6000);
    for (let i = 0; i < T.n; i++) { assert.ok(Math.abs(T.k[i]) < 1 / (def.real ? 12 : 20)); assert.ok(Math.min(T.extL[i], T.extR[i]) >= 10); }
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
    Object.assign(b.in, { steer: st, throttle: thr, brake: brk, digital: true }); R.tick(DT);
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

// Линията за помощ: пълна спирачка от началото на червеното трябва да стига до завоя със скоростта за него, не много преди него.
for (const def of TRACKS) test(`${def.id}: червеното започва там, където трябва да се спира`, () => {
  const T = buildTrack(def), P = guideProfile(T), out = new Float32Array(4); let zones = 0; const V = [];
  for (let i = 1; i < T.n; i++) { // завои: места, където профилът има дъно след силно спиране
    if (!(P[i] < P[i - 1] && P[i] <= P[(i + 1) % T.n])) continue; let a = i; while (P[(a - 1 + T.n) % T.n] > P[a] && i - a < 90) a--; if (P[(a + T.n) % T.n] - P[i] < 18) continue;
    const b = new Bike(T, 0); b.assist = 1; const s0 = a * T.ds - 60, j = Math.floor((s0 + T.len) / T.ds) % T.n; b.place((s0 + T.len) % T.len, T.line[j], Math.min(80, P[(a + T.n) % T.n]) - 3); b.h += Math.atan2(...b.aim(12, 1)) - b.h; b.lean = Math.atan(b.v ** 2 * T.klineRaw[j] / 9.81) * 0.9;
    let st = 0, red = null, n = 0, v0 = 0, waste = 0; const rel = () => ((i * T.ds - b.s) % T.len + T.len * 1.5) % T.len - T.len / 2;
    while (rel() > 0 && n++ < 20 / DT && b.state === 'ride') { plan(T, b.s, b.v, out, 4); if (red == null && out[0] < -0.5 && rel() <= (i - a) * T.ds) { red = rel(); v0 = b.v; } const gas = out[0] > 0.6, brk = out[0] < -0.5 ? 1 : 0; if (red != null && gas) waste += DT;
      const [dx, dz] = b.aim(6 + b.v * 0.36, 1), an = Math.atan2(dx, dz) - b.h; st = Math.max(-1, Math.min(1, Math.atan(b.v ** 2 * 2 * Math.sin(an) / Math.hypot(dx, dz) / 9.81) / 1.02)); Object.assign(b.in, { steer: st, throttle: gas ? 1 : 0, brake: brk }); b.step(DT); }
    if (red == null || v0 - P[i] < 12) continue; zones++; V.push(`${red.toFixed(0)}м ${(v0 * 3.6).toFixed(0)}→${(b.v * 3.6).toFixed(0)} (${(P[i] * 3.6).toFixed(0)}) газ ${waste.toFixed(2)}с`);
    assert.ok(b.state === 'ride' && Math.abs(b.v / P[i] - 1) < 0.1, `завой ${i}: ${V.at(-1)}`); assert.ok(waste < 0.35, `завой ${i}: ${V.at(-1)}`);
  }
  console.log(def.id, 'спирания: начало на червеното, км/ч (нужни), подкана за газ', V.join(' ')); assert.ok(zones >= 3);
});
// Помощта при клавиши не кара вместо играча
for (const def of TRACKS) test(`${def.id}: с клавиши, но без завиване, моторът излиза от пистата`, () => {
  const R = new Race(buildTrack(def), { humans: 1, ai: 0, laps: 1, assists: [1] }), b = R.bikes[0]; let off = 0;
  for (let n = 0; n < 40 / DT; n++) { b.in.throttle = 1; b.in.digital = true; R.tick(DT); if (Math.abs(b.d) > 8.3) off++; }
  assert.ok(off * DT > 3);
});
