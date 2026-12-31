// Реактор с три помпи. A + B → P (с катализатор K), 2B → S (утайка), P + K → S (разпад). Всичко отделя топлина.
export const TEND = 60, DT = .05, TMAX = 105;
// rec: минути за вкарване на всяко вещество {a, b, k} и температура на охлаждащата вода tc; noise: множители
export function newBatch(rec, n = { a: 1, b: 1, k: 1, q: 1, u: 1 }) { return { rec, n, A: 0, B: 0, K: 0, P: 0, S: 0, T: 35, t: 0, fa: 0, fb: 0, fk: 0, tm: 35, boom: false, done: false }; }
export function stepBatch(s) {
  if (s.done) return; const { rec, n } = s, f = (m, d) => (d < 1 ? Math.min(1 - d, DT / m) : 0); const da = f(rec.a, s.fa), db = f(rec.b, s.fb), dk = f(rec.k, s.fk); s.fa += da; s.fb += db; s.fk += dk; s.A += da * n.a; s.B += db * n.b; s.K += dk * n.k;
  const ar = e => Math.exp(e * (1 / 333 - 1 / (273 + s.T))), r1 = n.q * 1.1 * ar(5000) * (.06 + s.K) * s.A * s.B, r2 = .13 * ar(7500) * s.B * s.B, r3 = .019 * ar(9500) * s.K * s.K * s.P;
  s.A = Math.max(0, s.A - r1 * DT); s.B = Math.max(0, s.B - (r1 + 2 * r2) * DT); s.P = Math.max(0, s.P + (r1 - r3) * DT); s.S += (r2 * 2 + r3) * DT; s.heat = r1 + r2 * 3 + r3 * .5; s.T += (s.heat * 95 - .16 * n.u * (s.T - rec.tc) - (da + db) * 6) * DT; s.tm = Math.max(s.tm, s.T); s.t += DT;
  if (s.T > TMAX) { s.boom = true; s.done = true; } if (s.t >= TEND) s.done = true;
}
export const result = s => ({ y: s.boom ? 0 : s.P, pur: s.boom ? 0 : s.P / (s.P + s.S + s.A * .5 + s.B * .5 + 1e-9), boom: s.boom, tm: s.tm, S: s.S, left: s.A + s.B });
export const quality = q => (q.boom ? 0 : Math.min(1, q.y * .6 + q.pur * .4));
export const noise = (R, a) => ({ a: 1 + R.gauss(0, .04 * a), b: 1 + R.gauss(0, .06 * a), k: 1 + R.gauss(0, .12 * a), q: 1 + R.gauss(0, .12 * a), u: 1 + R.gauss(0, .12 * a) });
export function runBatch(rec, n) { const s = newBatch(rec, n); while (!s.done) stepBatch(s); return result(s); }
