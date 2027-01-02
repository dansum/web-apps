// Реактор с три помпи. A + B → P (с катализатор K), 2B → S (утайка), P + K → S (разпад). Всичко отделя топлина.
export const TEND = 60, DT = .05, TMAX = 105;
// rec: минути за вкарване на всяко вещество {a, b, k} и температура на охлаждащата вода tc; noise: множители
// Шум = всичко, което моделът не описва. sig 0..1. Скоростите блуждаят (процес на Орнщайн–Уленбек), а понякога се случва и събитие.
export const EVENTS = ['surge', 'clog', 'cool', 'stir', 'dirt'];
const TAU = 4, EV = 5; // минути „памет“ на блуждаенето; на колко стъпки се обновява
export function newBatch(rec, n = { a: 1, b: 1, k: 1, q: 1, u: 1 }, sig = 0, R = null) { return { rec, n, sig: R ? sig : 0, R, A: 0, B: 0, K: 0, P: 0, S: 0, T: 35, t: 0, i: 0, fa: 0, fb: 0, fk: 0, tm: 35, boom: false, done: false, x: [0, 0, 0, 0], m: [1, 1, 1, 1], ev: null, log: [] }; }
const AMP = [.4, .5, .28, .45]; // главна реакция, утайка, охлаждане, помпи
function shake(s) { const { R, sig, x, m } = s, h = EV * DT; for (let j = 0; j < 4; j++) { const a = AMP[j] * sig; x[j] += -x[j] * h / TAU + a * Math.sqrt(2 * h / TAU) * R.gauss(); m[j] = Math.exp(x[j] - a * a / 2); } if (s.ev && s.t > s.ev.end) s.ev = null; if (!s.ev && s.t < 50 && R() < .05 * sig * h) { const k = R.pick(EVENTS); if (!((k === 'surge' || k === 'clog') && s.fb >= 1)) { s.ev = { k, t: s.t, end: s.t + R.range(3, 6) }; s.log.push(s.ev); } } }
export function stepBatch(s) {
  if (s.done) return; if (s.sig && s.i++ % EV === 0) shake(s); const { rec, n, m } = s, e = s.ev && s.ev.k, f = (q, d, v) => (d < 1 ? Math.min(1 - d, DT / q * v) : 0); const da = f(rec.a, s.fa, m[3]), db = f(rec.b, s.fb, m[3] * (e === 'surge' ? 3 : e === 'clog' ? .1 : 1)), dk = f(rec.k, s.fk, m[3]); s.fa += da; s.fb += db; s.fk += dk; s.A += da * n.a; s.B += db * n.b; s.K += dk * n.k;
  const ar = q => Math.exp(q * (1 / 333 - 1 / (273 + s.T))), mix = e === 'stir' ? .35 : 1, r1 = m[0] * mix * n.q * 1.1 * ar(5000) * (.06 + s.K) * s.A * s.B, r2 = m[1] * (e === 'dirt' ? 3 : 1) * .13 * ar(7500) * s.B * s.B, r3 = .019 * ar(9500) * s.K * s.K * s.P;
  s.A = Math.max(0, s.A - r1 * DT); s.B = Math.max(0, s.B - (r1 + 2 * r2) * DT); s.P = Math.max(0, s.P + (r1 - r3) * DT); s.S += (r2 * 2 + r3) * DT; s.heat = r1 + r2 * 3 + r3 * .5; s.T += (s.heat * 95 - .16 * n.u * m[2] * (e === 'cool' ? .3 : 1) * (s.T - rec.tc) - (da + db) * 6) * DT; s.tm = Math.max(s.tm, s.T); s.t += DT;
  if (s.T > TMAX) { s.boom = true; s.done = true; } if (s.t >= TEND) s.done = true;
}
export const result = s => ({ y: s.boom ? 0 : s.P, pur: s.boom ? 0 : s.P / (s.P + s.S + s.A * .5 + s.B * .5 + 1e-9), boom: s.boom, tm: s.tm, S: s.S, left: s.A + s.B, ev: s.log.length });
export const quality = q => (q.boom ? 0 : Math.min(1, q.y * .6 + q.pur * .4));
// Разлики между партидите: дозировка, катализатор, активност, охлаждане
export const noise = (R, a) => ({ a: 1 + R.gauss(0, .06 * a), b: 1 + R.gauss(0, .09 * a), k: Math.max(.2, 1 + R.gauss(0, .2 * a)), q: Math.max(.3, 1 + R.gauss(0, .2 * a)), u: Math.max(.3, 1 + R.gauss(0, .18 * a)) });
export function runBatch(rec, sig = 0, R = null) { const s = newBatch(rec, R ? noise(R, sig) : undefined, sig, R); while (!s.done) stepBatch(s); return result(s); }
