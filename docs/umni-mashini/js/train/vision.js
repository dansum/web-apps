// Малка конволюционна мрежа за снимки 16×16 и генератор на снимки на метал.
import { rng, clamp } from '../core/util.js';
export const N = 16;
// Класове: 0 здрав, 1 драскотина, 2 дупчица (пора), 3 пукнатина, 4 вдлъбнатина
export function image(R, cls, { light = 0, hard = 0 } = {}) {
  const a = new Float32Array(N * N), b = R.range(.5, .62), gx = R.range(-.06, .06), gy = R.range(-.06, .06), rows = Array.from({ length: N }, () => R.gauss(0, .025));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) a[y * N + x] = b + rows[y] + gx * (x / 8 - 1) + gy * (y / 8 - 1) + R.gauss(0, .025);
  const k = 1 - hard * .35, add = (x, y, v) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y; for (const [i, j, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) { const p = X + i, q = Y + j; if (p >= 0 && q >= 0 && p < N && q < N) a[q * N + p] += v * w; } };
  if (cls === 1) { const an = R.range(.25, 2.9), l = R.range(8, 14), cx = R.range(5, 11), cy = R.range(5, 11), v = .26 * k; for (let t = -l / 2; t < l / 2; t += .5) add(cx + Math.cos(an) * t, cy + Math.sin(an) * t, v * .6); }
  else if (cls === 2) { const n = R.int(1, 3); for (let i = 0; i < n; i++) { const cx = R.range(3, 12.5), cy = R.range(3, 12.5), q = R.range(.9, 1.5); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) add(cx + x, cy + y, -.34 * k * Math.exp(-(x * x + y * y) / (q * q))); } }
  else if (cls === 3) { let x = R.range(2, 5), y = R.range(3, 13), an = R.range(-.5, .5); for (let i = 0; i < 26; i++) { add(x, y, -.2 * k); if (i % 4 === 0) an = R.range(-1.1, 1.1); x += Math.cos(an) * .5; y += Math.sin(an) * .5; } }
  else if (cls === 4) { const cx = R.range(5, 11), cy = R.range(5, 11), q = R.range(2.4, 3.6); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = x - cx, dy = y - cy, e = Math.exp(-(dx * dx + dy * dy) / (q * q)); a[y * N + x] += k * .16 * e * (dx + dy) / q; } }
  if (light) { const br = R.range(-.2, .22) * light, c = 1 + R.range(-.35, .25) * light, g = R.range(-.24, .24) * light, g2 = R.range(-.24, .24) * light; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; a[i] = (a[i] - .55) * c + .55 + br + g * (x / 8 - 1) + g2 * (y / 8 - 1); } }
  for (let i = 0; i < a.length; i++) a[i] = clamp(a[i], 0, 1); return a;
}
export function dataset(R, n, C, o) { return Array.from({ length: n }, (_, i) => { const y = R() < .34 ? 0 : 1 + (i % (C - 1)); return { y, x: image(R, y, { hard: o.hard, light: o.light(R) }) }; }); }
export class CNN {
  constructor(F, C, seed = 1) {
    this.F = F; this.C = C; this.G = 2 * F; const R = rng(seed), G = this.G; this.n1 = F * 10; this.n2 = G * (F * 9 + 1); this.n3 = C * (G * 25 + 1); this.p = new Float32Array(this.n1 + this.n2 + this.n3);
    const init = (o, no, ni) => { for (let j = 0; j < no; j++) for (let i = 0; i < ni; i++) this.p[o + j * (ni + 1) + i] = R.gauss(0, Math.sqrt(2 / ni) * (no === C ? .3 : 1)); }; init(0, F, 9); init(this.n1, G, F * 9); init(this.n1 + this.n2, C, G * 25);
    this.a1 = new Float32Array(F * 196); this.m1 = new Float32Array(F * 49); this.ix = new Int16Array(F * 49); this.a2 = new Float32Array(G * 25); this.o = new Float32Array(C); this.g = new Float32Array(this.p.length); this.dm = new Float32Array(F * 49); this.d1 = new Float32Array(F * 196); this.d2 = new Float32Array(G * 25);
  }
  forward(x) {
    const { F, G, C, p, a1, m1, ix, a2, o } = this; this.x = x;
    for (let f = 0; f < F; f++) { const k = f * 10; for (let y = 0; y < 14; y++) for (let q = 0; q < 14; q++) { const i = y * 16 + q; const s = p[k + 9] + p[k] * (x[i] - .55) + p[k + 1] * (x[i + 1] - .55) + p[k + 2] * (x[i + 2] - .55) + p[k + 3] * (x[i + 16] - .55) + p[k + 4] * (x[i + 17] - .55) + p[k + 5] * (x[i + 18] - .55) + p[k + 6] * (x[i + 32] - .55) + p[k + 7] * (x[i + 33] - .55) + p[k + 8] * (x[i + 34] - .55); a1[f * 196 + y * 14 + q] = s > 0 ? s : 0; }
      for (let y = 0; y < 7; y++) for (let q = 0; q < 7; q++) { const b = f * 196 + y * 28 + q * 2; let m = b; if (a1[b + 1] > a1[m]) m = b + 1; if (a1[b + 14] > a1[m]) m = b + 14; if (a1[b + 15] > a1[m]) m = b + 15; const z = f * 49 + y * 7 + q; m1[z] = a1[m]; ix[z] = m; } }
    const o2 = this.n1, S = F * 9 + 1; for (let g = 0; g < G; g++) for (let y = 0; y < 5; y++) for (let q = 0; q < 5; q++) { let s = p[o2 + g * S + F * 9]; for (let f = 0; f < F; f++) { const k = o2 + g * S + f * 9, i = f * 49 + y * 7 + q; s += p[k] * m1[i] + p[k + 1] * m1[i + 1] + p[k + 2] * m1[i + 2] + p[k + 3] * m1[i + 7] + p[k + 4] * m1[i + 8] + p[k + 5] * m1[i + 9] + p[k + 6] * m1[i + 14] + p[k + 7] * m1[i + 15] + p[k + 8] * m1[i + 16]; } a2[g * 25 + y * 5 + q] = s > 0 ? s : 0; }
    const o3 = o2 + this.n2, T = G * 25; let mx = -1e9; for (let c = 0; c < C; c++) { const k = o3 + c * (T + 1); let s = p[k + T]; for (let i = 0; i < T; i++) s += p[k + i] * a2[i]; o[c] = s; if (s > mx) mx = s; } let z = 0; for (let c = 0; c < C; c++) z += (o[c] = Math.exp(o[c] - mx)); for (let c = 0; c < C; c++) o[c] /= z; return o;
  }
  backward(y) {
    const { F, G, C, p, g, x, m1, ix, a2, o, dm, d1, d2 } = this, o2 = this.n1, o3 = o2 + this.n2, T = G * 25, S = F * 9 + 1; const loss = -Math.log(o[y] + 1e-9); d2.fill(0); dm.fill(0); d1.fill(0);
    for (let c = 0; c < C; c++) { const e = o[c] - (c === y ? 1 : 0), k = o3 + c * (T + 1); for (let i = 0; i < T; i++) { d2[i] += e * p[k + i]; g[k + i] += e * a2[i]; } g[k + T] += e; }
    for (let q = 0; q < G; q++) for (let j = 0; j < 25; j++) { const e = a2[q * 25 + j] > 0 ? d2[q * 25 + j] : 0; if (!e) continue; const Y = (j / 5) | 0, X = j % 5; g[o2 + q * S + F * 9] += e; for (let f = 0; f < F; f++) { const k = o2 + q * S + f * 9, i = f * 49 + Y * 7 + X; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const w = k + a * 3 + b, z = i + a * 7 + b; g[w] += e * m1[z]; dm[z] += e * p[w]; } } }
    for (let i = 0; i < dm.length; i++) if (m1[i] > 0) d1[ix[i]] += dm[i];
    for (let f = 0; f < F; f++) for (let j = 0; j < 196; j++) { const e = d1[f * 196 + j]; if (!e) continue; const Y = (j / 14) | 0, X = j % 14, k = f * 10, i = Y * 16 + X; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) g[k + a * 3 + b] += e * (x[i + a * 16 + b] - .55); g[k + 9] += e; } return loss;
  }
  step(lr, n) { if (!this.m) { this.m = new Float32Array(this.p.length); this.v = new Float32Array(this.p.length); this.t = 0; } this.t++; const c1 = 1 - .9 ** this.t, c2 = 1 - .999 ** this.t, { p, g, m, v } = this; for (let i = 0; i < p.length; i++) { const G = g[i] / n; m[i] = .9 * m[i] + .1 * G; v[i] = .999 * v[i] + .001 * G * G; p[i] -= lr * m[i] / c1 / (Math.sqrt(v[i] / c2) + 1e-7); } g.fill(0); }
}
const LT = p => R => (p.aug ? (R() < .75 ? R.range(.3, 1.1) : 0) : 0);
export const testSet = p => dataset(rng(999), 400, p.C, { hard: p.hard, light: R => (R() < .5 ? 1 : 0) });
export function evaluate(net, set) { const C = net.C, cm = Array.from({ length: C }, () => new Array(C).fill(0)); let ok = 0; for (const d of set) { const o = net.forward(d.x), k = o.indexOf(Math.max(...o)); cm[d.y][k]++; if (k === d.y) ok++; } return { acc: ok / set.length, cm }; }
export async function train(p, h) {
  const R = rng(p.seed || 2), D = dataset(R, p.n, p.C, { hard: p.hard, light: LT(p) }), V = testSet(p), net = new CNN(p.F, p.C, p.seed || 2); let best = null, bA = -1, e = 0, stop = false;
  for (; e < p.epochs && !stop; e++) { R.shuffle(D); let loss = 0, ok = 0; for (let s = 0; s < D.length && !stop; s += 16) { const z = Math.min(D.length, s + 16); for (let i = s; i < z; i++) { const o = net.forward(D[i].x); if (o.indexOf(Math.max(...o)) === D[i].y) ok++; loss += net.backward(D[i].y); } net.step(p.lr, z - s); if (s % 480 === 0 && s) stop = await h.progress((e + s / D.length) / p.epochs, {}); }
    const v = evaluate(net, V); if (v.acc > bA) { bA = v.acc; best = net.p.slice(); } if (await h.progress((e + 1) / p.epochs, { y: [ok / D.length, v.acc], w: net.p.slice(0, net.n1), ep: e + 1 })) stop = true; }
  net.p.set(best); return { w: best, ...evaluate(net, V), epochs: e };
}
export function bench(p) { const R = rng(1), net = new CNN(p.F, p.C), D = dataset(R, 24, p.C, { hard: 0, light: LT(p) }), t0 = performance.now(); let c = 0; do { for (const d of D) { net.forward(d.x); net.backward(d.y); c++; if (c % 16 === 0) net.step(1e-4, 16); } } while (performance.now() - t0 < 170); const per = (performance.now() - t0) / c; return per * (p.n * p.epochs + 400 * .4 * p.epochs) + p.n * .02 + 50; }
