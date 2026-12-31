// Физика на самосвала, път и обучение. Ползва се и от играта, и от Web Worker.
import { MLP } from '../core/nn.js';
import { rng, clamp } from '../core/util.js';
import { evolve } from './cem.js';
export const HW = 11, DS = 2, NI = 7, RAYS = [-1.05, -.45, 0, .45, 1.05], RMAX = 50;
export function makeRoad(seed, len = 520) {
  const R = rng(seed), n = Math.round(len / DS) + 40, X = new Float32Array(n), Z = new Float32Array(n), Y = new Float32Array(n), A = new Float32Array(n), G = new Float32Array(n);
  const w = [[R.range(.5, .75), R.range(95, 130), R.range(0, 6.28)], [R.range(.25, .4), R.range(50, 70), R.range(0, 6.28)]], g1 = R.range(.05, .085), ph = R.range(0, 6.28);
  let x = 0, z = 0, y = 0;
  for (let i = 0; i < n; i++) { const s = i * DS, e = clamp((s - 20) / 60, 0, 1); let a = 0; for (const q of w) a += q[0] * Math.sin(6.2832 * s / q[1] + q[2]); a *= e; const g = -(g1 * (.55 + .45 * Math.sin(s / 70 + ph))) * e; X[i] = x; Z[i] = z; Y[i] = y; A[i] = a; G[i] = g; x += Math.cos(a) * DS; z += Math.sin(a) * DS; y += g * DS; }
  return { X, Z, Y, A, G, n, goal: n - 30, len };
}
const near = (rd, x, z, i) => { let b = 1e9, k = i; for (let j = Math.max(0, i - 6), e = Math.min(rd.n - 1, i + 6); j <= e; j++) { const d = (rd.X[j] - x) ** 2 + (rd.Z[j] - z) ** 2; if (d < b) { b = d; k = j; } } return k; };
export function newTruck(rd, { wet = 0, load = 1 } = {}) { return { x: rd.X[4], z: rd.Z[4], a: rd.A[4], v: 2, i: 4, t: 0, wet, load, off: false, done: false, obs: new Float32Array(NI), rays: new Float32Array(5), lat: 0, slip: 0, st: 0, thr: 0, minE: HW, over: 0, edge: 0 }; }
export function sense(rd, s) {
  for (let r = 0; r < 5; r++) { const a = s.a + RAYS[r], c = Math.cos(a), q = Math.sin(a); let d = 0, i = s.i; while (d < RMAX) { d += 4; const x = s.x + c * d, z = s.z + q * d; let p = i, b = 1e9; for (let j = Math.max(0, i - 3), e = Math.min(rd.n - 1, i + 4); j <= e; j++) { const D = (rd.X[j] - x) ** 2 + (rd.Z[j] - z) ** 2; if (D < b) { b = D; p = j; } } i = p; if (b > HW * HW) { d -= Math.min(4, Math.sqrt(b) - HW); break; } } s.rays[r] = Math.min(d, RMAX); s.obs[r] = s.rays[r] / RMAX * 2 - 1; }
  s.obs[5] = s.v / 8 - 1; s.obs[6] = rd.G[s.i] * 10; return s.obs;
}
export function step(rd, s, steer, thr, dt = .1) {
  s.st += clamp(steer * .5 - s.st, -.6 * dt * 2, .6 * dt * 2); s.thr = thr;
  const mu = s.wet ? .17 : .3, brake = s.wet ? 1.1 : 2, m = s.load ? 1 : 1.5; // натовареният ускорява по-бавно
  s.v = clamp(s.v + ((thr > 0 ? thr * .9 * m : thr * brake) - 9.81 * rd.G[s.i] - .15 - .0012 * s.v * s.v) * dt, 0, 17);
  let w = s.v / 6 * Math.tan(s.st); const wm = mu * 9.81 / Math.max(1, s.v); s.slip = Math.abs(w) > wm ? 1 : 0; w = clamp(w, -wm, wm);
  s.a += w * dt; s.x += Math.cos(s.a) * s.v * dt; s.z += Math.sin(s.a) * s.v * dt; s.i = near(rd, s.x, s.z, s.i); s.t += dt;
  s.lat = -(s.x - rd.X[s.i]) * Math.sin(rd.A[s.i]) + (s.z - rd.Z[s.i]) * Math.cos(rd.A[s.i]); const e = HW - Math.abs(s.lat); s.minE = Math.min(s.minE, e); if (e < 3.5) s.edge += dt; if (s.slip) s.over += dt;
  if (e < 0) s.off = true; if (s.i >= rd.goal) s.done = true;
}
export const net = (hid, w) => { const n = new MLP([NI, hid, 2], { out: 'tanh' }); if (w) n.p.set(w); return n; };
export function episode(rd, n, o, p) {
  const s = newTruck(rd, o); let still = 0;
  while (!s.off && !s.done && s.t < 90) { const y = n.forward(sense(rd, s)); step(rd, s, y[0], y[1]); if (s.v < .4) { still += .1; if (still > 4) break; } }
  const pr = clamp((s.i - 4) / (rd.goal - 4), 0, 1), avg = pr * rd.len / Math.max(5, s.t);
  return 100 * pr + (s.done ? 20 : 0) + pr * avg * 2.4 * p.speed - pr * p.safe * (s.edge * 1.2 + s.over * .8) - (s.off ? 5 : 0);
}
const cases = p => Array.from({ length: p.roads }, (_, i) => ({ rd: makeRoad(101 + i * 7), o: { wet: i < Math.round(p.wet * p.roads) ? 1 : 0, load: i % 2 ? 0 : 1 } }));
const evalFn = p => { const cs = cases(p), n = net(p.hid); return w => { n.p.set(w); let f = 0; for (const c of cs) f += episode(c.rd, n, c.o, p); return f / cs.length; }; };
export async function train(p, h) { const f = evalFn(p); return evolve({ dim: net(p.hid).count, pop: p.pop, gens: p.gens, sigma: p.sigma, seed: p.seed || 5, evalFn: f, h }); }
// Замер: пълен курс с проста шофьорска логика + мрежата, умножен по броя курсове.
export function bench(p) {
  const rd = makeRoad(3), n = net(p.hid), t0 = performance.now(); let c = 0;
  do { const s = newTruck(rd, { wet: 1 }); while (!s.done && !s.off && s.t < 90) { const o = sense(rd, s); n.forward(o); step(rd, s, (o[3] - o[1]) * .9 + (o[4] - o[0]) * .5, o[2] * .8 - s.v / 14); } c++; } while (performance.now() - t0 < 160);
  return (performance.now() - t0) / c * p.pop * p.gens * p.roads * .85 + 60;
}
