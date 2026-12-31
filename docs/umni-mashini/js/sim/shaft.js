// Една фабрика, два века: обща парна машина с вал и ремъци срещу отделни електродвигатели.
// 8 места: колона 0–3 (0 е до парната машина), редица 0–1.
export const SLOTS = Array.from({ length: 8 }, (_, i) => ({ c: i % 4, r: i / 4 | 0 }));
export const MACH = [{ id: 'hammer', p: 16 }, { id: 'saw', p: 4 }, { id: 'lathe', p: 9 }, { id: 'drill', p: 3 }, { id: 'mill', p: 12 }, { id: 'grind', p: 4 }]; // зъбно колело: изковаване, рязане, струговане, пробиване, зъби, шлифоване
const CD = 4, RD = 5; // метри между колони и редици
// Материалът влиза и излиза през портата вдясно (до колона 3)
export const walk = a => { let s = (3 - SLOTS[a[0]].c + 3 - SLOTS[a[5]].c) * CD; for (let i = 1; i < 6; i++) { const p = SLOTS[a[i - 1]], q = SLOTS[a[i]]; s += Math.abs(p.c - q.c) * CD + Math.abs(p.r - q.r) * RD; } return s; };
export const motorsOf = n => (n === 1 ? [[0, 1, 2, 3, 4, 5]] : n === 2 ? [[0, 1, 2], [3, 4, 5]] : n === 3 ? [[0, 1], [2, 3], [4, 5]] : [0, 1, 2, 3, 4, 5].map(i => [i]));
const WK = { steam: .1, el: .24 }; // при парата темпото се определя от вала, не от носенето
// Мощност от източника, kW
export function power(a, mode, motors = 6) {
  if (mode === 'steam') { let far = 0, s = 0; a.forEach((q, i) => { const c = SLOTS[q].c; far = Math.max(far, c); s += MACH[i].p * (1 + .34 * (c + 1)); }); return s * .8 + 5 * (far + 1); }
  let s = 0; motorsOf(motors).forEach(gr => { const cs = gr.map(i => a[i]); let len = 0; for (let i = 1; i < cs.length; i++) len += Math.abs(SLOTS[cs[i]].c - SLOTS[cs[0]].c) + Math.abs(SLOTS[cs[i]].r - SLOTS[cs[0]].r); s += gr.reduce((q, i) => q + MACH[i].p, 0) * (gr.length > 1 ? .72 : .55) * (1 + .05 * len) / .87 + (gr.length > 1 ? 1.2 * gr.length : 0); }); return s;
}
// Дневна цена: енергия, носене, престой, капитал. rel: шанс за повреда на ремък/двигател
const pStop = (mode, motors, a) => (mode === 'steam' ? .035 + .008 * (1 + Math.max(...a.map(q => SLOTS[q].c))) + 6 * .012 : .006 * motors + (6 - motors) * .012);
export function perDay(a, mode, motors = 6) { const kw = power(a, mode, motors), w = walk(a), out = 100 * (1 - pStop(mode, motors, a) * (mode === 'steam' ? .5 : .5 * Math.max(...motorsOf(motors).map(g => g.length)) / 6)) * 34 / (28 + w * WK[mode]), eff = mode === 'steam' ? .06 : .33, coal = kw * 10 / 8.1 / eff; return { kw, w, out, coal, cost: (coal * .11 + w * (mode === 'steam' ? .8 : 2.1) + (mode === 'steam' ? 26 : 5 + motors * 4) + 95) / out }; }
export function day(a, mode, motors, R) { const b = perDay(a, mode, motors), ev = []; let o = 34 / (28 + b.w * WK[mode]) * 100 * (1 + R.gauss(0, .025)); if (mode === 'steam') { if (R() < .035 + .008 * 4) { ev.push('main'); o *= R.range(.2, .7); } a.forEach((q, i) => { if (R() < .012) { ev.push(i); o *= R.range(.4, .8); } }); } else motorsOf(motors).forEach(g => { if (R() < (g.length > 1 ? .012 * g.length : .006)) { ev.push(g[0]); o *= 1 - R.range(.2, .7) * (g.length === 6 ? 1 : .25 + g.length * .12); } }); return { out: o, ev }; }
export function perms(f) { const u = new Array(8).fill(false), a = []; const go = i => { if (i === 6) return f(a); for (let s = 0; s < 8; s++) if (!u[s]) { u[s] = true; a[i] = s; go(i + 1); u[s] = false; } }; go(0); }
export const best = (mode, ms = [6]) => { let b = { v: 1e9 }, w = 0, all = 0, n = 0; ms.forEach(m => perms(a => { const v = perDay(a, mode, m).cost; n++; all += v; if (v > w) w = v; if (v < b.v) b = { v, a: [...a], m }; })); return { ...b, worst: w, avg: all / n }; };
