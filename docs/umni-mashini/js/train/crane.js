// Кран: количка с окачен товар. Физика и обучение.
import { MLP } from '../core/nn.js';
import { rng, clamp } from '../core/util.js';
import { evolve } from './cem.js';
export const DT = .05, VMAX = 4, AMAX = .8, NI = 5;
export const newCrane = (o = {}) => ({ x: 0, v: 0, th: 0, w: 0, l: 18, wind: 0, gust: 0, target: 30, t: 0, ok: 0, done: false, a: 0, obs: new Float32Array(NI), ...o });
export function step(s, u, dt = DT) {
  let a = clamp(u, -1, 1) * AMAX; if ((s.v >= VMAX && a > 0) || (s.v <= -VMAX && a < 0)) a = 0; s.a = a;
  const wa = s.wind * (1 + s.gust * Math.sin(s.t * .9) * Math.sin(s.t * .37 + 1)); // ускорение от вятъра, m/s²
  s.w += (-(9.81 / s.l) * Math.sin(s.th) - (a / s.l) * Math.cos(s.th) + (wa / s.l) * Math.cos(s.th) - .02 * s.w) * dt; s.th += s.w * dt;
  s.v = clamp(s.v + a * dt, -VMAX, VMAX); s.x += s.v * dt; s.t += dt;
  s.ok = Math.abs(err(s)) < .5 && Math.abs(s.w * s.l + s.v) < .25 ? s.ok + dt : 0; if (s.ok > 1) s.done = true;
}
export const err = s => s.x + s.l * Math.sin(s.th) - s.target;
export function sense(s) { const o = s.obs; o[0] = clamp((s.target - s.x) / 10, -1.5, 1.5); o[1] = s.v / VMAX; o[2] = s.th * 8; o[3] = s.w * 14; o[4] = s.l / 12 - 1.5; return o; }
export const net = (hid, w) => { const n = new MLP(hid ? [NI, hid, 1] : [NI, 1], { out: 'tanh' }); if (w) n.p.set(w); return n; };
export function episode(n, o, p) {
  const s = newCrane(o); let c = 0, m = 0; const T = 45; while (!s.done && s.t < T) { step(s, n.forward(sense(s))[0]); const e = Math.abs(err(s)); c += Math.min(1.5, e / Math.abs(o.target)) * DT + DT * .5 * Math.min(1, e); m = Math.max(m, Math.abs(s.th)); if (e < 6) c += DT * .12 * Math.min(4, Math.abs(s.w * s.l + s.v)) + DT * .06 * e; }
  return 100 - 1.6 * s.t * p.speed - 1.2 * c - p.sway * m * 57.3 * 1.1 + (s.done ? 20 : -15);
}
export const cases = p => { const R = rng(77), n = p.eps || 4; return Array.from({ length: n }, (_, i) => ({ target: (i % 2 ? -1 : 1) * R.range(12, 38), l: p.rand ? R.range(10, 27) : 18, wind: p.wind ? (i % 4 < 2 ? 1 : -1) * R.range(0, .16) : 0, gust: p.wind ? .8 : 0 })); };
export async function train(p, h) { const cs = cases(p), n = net(p.hid), f = w => { n.p.set(w); let q = 0; for (const c of cs) q += episode(n, c, p); return q / cs.length; }; return evolve({ dim: n.count, pop: p.pop, gens: p.gens, sigma: p.sigma, seed: p.seed || 3, evalFn: f, h }); }
export function bench(p) { const n = net(p.hid), t0 = performance.now(); let c = 0; do { const s = newCrane(); while (s.t < 28) { step(s, n.forward(sense(s))[0] * .1); } c++; } while (performance.now() - t0 < 160); return (performance.now() - t0) / c * p.pop * p.gens * (p.eps || 4) * 1.15 + 60; }
