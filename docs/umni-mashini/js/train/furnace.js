// Пещ за нагряване на стоманена плоча: физика, обучение на модела и планиране с него.
import { MLP } from '../core/nn.js';
import { rng, clamp } from '../core/util.js';
export const DTm = 2, STEPS = 55, TARGET = 1200; // стъпка 2 min, общо 110 min
export const fresh = (o = {}) => ({ g: 700, s: 20, c: 20, d: .2, t: 0, fuel: 0, ...o });
export function phys(st, u) { // g – газ, s – повърхност, c – сърцевина (°C), d – дебелина (m)
  u = clamp(u, 0, 1); const n = 8, dt = DTm * 60 / n, C = 7850 * 690 * st.d / 2, h = 30 / (st.d * .3);
  for (let i = 0; i < n; i++) { const q = 5.67e-8 * .62 * ((st.g + 273) ** 4 - (st.s + 273) ** 4) * 2, k = 2 * h * (st.s - st.c); st.g += ((460 + 1010 * Math.sqrt(u + .002) - st.g) / 420 - q / 1.05e6) * dt; st.s += (q - k) / C * dt; st.c += k / C * dt; }
  st.t += DTm; st.fuel += (.08 + u) * DTm; return st;
}
export const enc = (g, s, c, d, u) => [g / 700 - 1, s / 650 - 1, c / 650 - 1, (d - .2) * 15, u * 2 - 1];
const SC = [150, 70, 60];
export function predict(net, st, u) { const y = net.forward(enc(st.g, st.s, st.c, st.d, u)); st.g += y[0] * SC[0]; st.s += y[1] * SC[1]; st.c += y[2] * SC[2]; st.t += DTm; st.fuel += (.08 + u) * DTm; return st; }
export const mk = (hid, w, seed = 1) => { const n = new MLP([5, hid, hid, 3], { seed }); if (w) n.p.set(w); return n; };
export function log(p, R) { // дневник от работа на пещта: колко смело са пробвани горелките
  const X = [], Y = []; let st = null, u = .5, k = 0; const n = Math.round(p.hours * 60 / DTm), b = p.bold;
  for (let i = 0; i < n; i++) { if (!st || st.t >= 110) { st = fresh({ d: p.vary ? R.range(.15, .25) : .2, g: R.range(550, 900) }); if (b > .3 && R() < b * .5) st.s = st.c = R.range(20, 1000); } if (k-- <= 0) { u = clamp(.55 + R.range(-.55, .55) * b, 0, 1); k = R.int(2, 7); } const a = { ...st }; phys(st, u); const e = p.noise; X.push(enc(a.g + R.gauss(0, e), a.s + R.gauss(0, e), a.c + R.gauss(0, e), a.d, u)); Y.push([(st.g - a.g) / SC[0], (st.s - a.s) / SC[1], (st.c - a.c) / SC[2]].map(v => v + R.gauss(0, e / 90))); }
  return { X, Y };
}
export function rollErr(net, p) { const R = rng(55); let e = 0, n = 0; for (let k = 0; k < 4; k++) { const a = fresh({ d: p.vary ? .16 + k * .028 : .2 }), b = { ...a }; let u = .8; for (let i = 0; i < STEPS; i++) { if (i % 9 === 0) u = R.range(.1, 1); if (i > 34) u = Math.min(u, .55); phys(a, u); predict(net, b, u); e += (a.c - b.c) ** 2 + (a.s - b.s) ** 2; n += 2; } } return Math.sqrt(e / n); }
export async function train(p, h) {
  const R = rng(p.seed || 4), D = log(p, R), net = mk(p.hid, null, p.seed || 4); let best = null, bE = 1e9, e = 0; const every = Math.max(1, Math.floor(p.epochs / 80));
  for (; e < p.epochs; e++) { const l = net.epoch(D.X, D.Y, { lr: p.lr * (1 - .9 * e / p.epochs), batch: 16, R }); if (e % every === 0 || e === p.epochs - 1) { let q = rollErr(net, p); if (!isFinite(q)) q = 2000; if (q < bE) { bE = q; best = net.p.slice(); } if (await h.progress((e + 1) / p.epochs, { y: [Math.min(400, q)], loss: l, ep: e + 1 })) break; } }
  return { w: best || net.p.slice(), err: bE, n: D.X.length };
}
export function bench(p) { const R = rng(1), D = log({ ...p, hours: 10 }, R), net = mk(p.hid), t0 = performance.now(); let c = 0; do { net.epoch(D.X, D.Y, { lr: 1e-4, batch: 16, R }); c += D.X.length; } while (performance.now() - t0 < 160); const ev = Math.min(80, p.epochs), per = (performance.now() - t0) / c; return per * (p.hours * 30 * p.epochs + ev * 4 * STEPS * .5) + 60; }
// Планиране: пробвай много програми за горелките в модела, вземи най-евтината, изпълни първата стъпка, повтори.
export function planner(net, { horizon = 25, gas = 1, R }) {
  let mu = null;
  return st => { const H = Math.max(1, Math.min(horizon, STEPS - Math.round(st.t / DTm))), K = 4, L = Math.ceil(H / K); if (!mu) mu = new Array(L).fill(.6); mu.length = L; for (let i = 0; i < L; i++) mu[i] ??= .4; let sg = new Array(L).fill(.3);
    for (let it = 0; it < 4; it++) { const P = []; for (let n = 0; n < 36; n++) { const U = mu.map((m, i) => clamp(n ? m + R.gauss(0, sg[i]) : m, 0, 1)), q = { ...st }; let J = 0; for (let k = 0; k < H; k++) { predict(net, q, U[(k / K) | 0]); if (q.s > 1245) J += (q.s - 1245) * .4; } const left = STEPS - Math.round(q.t / DTm), aim = left > 0 ? TARGET - left * 14 : TARGET; const e = Math.max(0, Math.abs((q.s + q.c) / 2 - aim) - (left > 0 ? 40 : 2)); J += e * 1.1 + (left > 0 ? .15 : 1.6) * Math.max(0, Math.abs(q.s - q.c) - (left > 0 ? 120 : 14)) + gas * 3 * (q.fuel - st.fuel); P.push([isFinite(J) ? J : 1e9, U]); } P.sort((a, b) => a[0] - b[0]); const E = P.slice(0, 7); mu = mu.map((_, i) => E.reduce((s, e) => s + e[1][i], 0) / 7); sg = mu.map((m, i) => Math.sqrt(E.reduce((s, e) => s + (e[1][i] - m) ** 2, 0) / 7) + .02); }
    const seq = Array.from({ length: H }, (_, k) => mu[(k / K) | 0]); if (Math.round(st.t / DTm) % K === K - 1) mu = mu.slice(1).concat(mu[mu.length - 1]).slice(0, L); return seq; };
}
