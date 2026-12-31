// Малка невронна мрежа (MLP) с Adam, написана на чист JavaScript. Работи в страницата и в Web Worker.
import { rng } from './util.js';
export class MLP {
  // sizes: напр. [2, 8, 1]; out: 'linear' | 'sigmoid' | 'softmax' | 'tanh'
  constructor(sizes, { out = 'linear', seed = 1, hidden = 'tanh' } = {}) {
    this.sizes = sizes; this.out = out; this.hidden = hidden;
    let n = 0; this.off = [];
    for (let l = 1; l < sizes.length; l++) { this.off.push(n); n += (sizes[l - 1] + 1) * sizes[l]; }
    this.p = new Float32Array(n);
    this.a = sizes.map(s => new Float32Array(s));
    this.d = sizes.map(s => new Float32Array(s));
    const R = rng(seed);
    for (let l = 1; l < sizes.length; l++) {
      const ni = sizes[l - 1], no = sizes[l], o = this.off[l - 1], s = Math.sqrt((hidden === 'relu' ? 2 : 1) / ni);
      for (let j = 0; j < no; j++) for (let i = 0; i < ni; i++) this.p[o + j * (ni + 1) + i] = R.gauss(0, s);
    }
    this.count = n;
  }
  forward(x) {
    const { sizes, a, p, off } = this;
    const n0 = sizes[0]; for (let i = 0; i < n0; i++) a[0][i] = x[i];
    const last = sizes.length - 1;
    for (let l = 1; l <= last; l++) {
      const ni = sizes[l - 1], no = sizes[l], A = a[l - 1], B = a[l]; let k = off[l - 1];
      for (let j = 0; j < no; j++) {
        let s = 0; for (let i = 0; i < ni; i++) s += p[k++] * A[i];
        s += p[k++];
        B[j] = l < last ? (this.hidden === 'relu' ? (s > 0 ? s : 0) : Math.tanh(s)) : s;
      }
    }
    const O = a[last];
    if (this.out === 'sigmoid') for (let j = 0; j < O.length; j++) O[j] = 1 / (1 + Math.exp(-O[j]));
    else if (this.out === 'tanh') for (let j = 0; j < O.length; j++) O[j] = Math.tanh(O[j]);
    else if (this.out === 'softmax') { let m = -1e9, s = 0; for (const v of O) if (v > m) m = v; for (let j = 0; j < O.length; j++) s += (O[j] = Math.exp(O[j] - m)); for (let j = 0; j < O.length; j++) O[j] /= s; }
    return O;
  }
  // Грешка: средноквадратична за linear, кръстосана ентропия за sigmoid и softmax.
  backward(y) {
    const { sizes, a, d, p, off, g } = this, last = sizes.length - 1; let loss = 0;
    for (let j = 0; j < sizes[last]; j++) {
      const e = a[last][j] - y[j]; d[last][j] = this.out === 'tanh' ? e * (1 - a[last][j] ** 2) : e;
      loss += this.out === 'softmax' ? (y[j] ? -Math.log(a[last][j] + 1e-9) : 0)
        : this.out === 'sigmoid' ? -(y[j] * Math.log(a[last][j] + 1e-9) + (1 - y[j]) * Math.log(1 - a[last][j] + 1e-9)) : e * e;
    }
    for (let l = last; l >= 1; l--) {
      const ni = sizes[l - 1], no = sizes[l], A = a[l - 1], D = d[l], P = d[l - 1]; let k = off[l - 1];
      P.fill(0);
      for (let j = 0; j < no; j++) { const dj = D[j]; for (let i = 0; i < ni; i++) { P[i] += p[k] * dj; g[k++] += dj * A[i]; } g[k++] += dj; }
      if (l > 1) for (let i = 0; i < ni; i++) P[i] *= this.hidden === 'relu' ? (A[i] > 0 ? 1 : 0) : 1 - A[i] * A[i];
    }
    return loss;
  }
  zero() { if (!this.g) { this.g = new Float32Array(this.count); this.m = new Float32Array(this.count); this.v = new Float32Array(this.count); this.t = 0; } this.g.fill(0); }
  step(lr, n, wd = 0) {
    this.t++; const { p, g, m, v } = this, c1 = 1 - 0.9 ** this.t, c2 = 1 - 0.999 ** this.t;
    for (let i = 0; i < p.length; i++) { const G = g[i] / n + wd * p[i]; m[i] = 0.9 * m[i] + 0.1 * G; v[i] = 0.999 * v[i] + 0.001 * G * G; p[i] -= lr * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-8); }
  }
  // Един преход през данните на порции. Връща средната грешка.
  epoch(X, Y, { lr = 0.01, batch = 16, wd = 0, R = Math.random } = {}) {
    const n = X.length, idx = this.idx && this.idx.length === n ? this.idx : (this.idx = Array.from({ length: n }, (_, i) => i));
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    let loss = 0;
    for (let s = 0; s < n; s += batch) { const e = Math.min(n, s + batch); this.zero(); for (let q = s; q < e; q++) { this.forward(X[idx[q]]); loss += this.backward(Y[idx[q]]); } this.step(lr, e - s, wd); }
    return loss / n;
  }
}
