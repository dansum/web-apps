// Разрез 100 × 60 m. Рудното тяло е една или две лещи (наклонени елипси). Догадките са частици с тегло.
import { clamp } from '../core/util.js';
export const W = 100, H = 60;
export const draw = (R, two) => { const e = () => [R.range(18, 82), R.range(14, 46), R.range(9, 24), R.range(4, 10), R.range(-.6, .6)]; return two ? [...e(), ...e()] : e(); };
const inE = (p, o, x, y) => { const c = Math.cos(p[o + 4]), s = Math.sin(p[o + 4]), dx = x - p[o], dy = y - p[o + 1], u = (dx * c + dy * s) / p[o + 2], v = (-dx * s + dy * c) / p[o + 3]; return u * u + v * v; };
export const ore = (p, x, y) => inE(p, 0, x, y) < 1 || (p.length > 5 && inE(p, 5, x, y) < 1);
const mag1 = (p, o, x) => { const dx = x - p[o], d = p[o + 1]; return p[o + 2] * p[o + 3] * 34 / (dx * dx * .7 + d * d); }; // колкото по-плитко и по-голямо, толкова по-силен сигнал
export const mag = (p, x) => mag1(p, 0, x) + (p.length > 5 ? mag1(p, 5, x) : 0);
// Сонда от (x, 0) под ъгъл a; проба на всеки 2 m
export const hole = (x, a, len = 56) => { const o = []; for (let d = 2; d <= len; d += 2) { const X = x + Math.sin(a) * d, Y = Math.cos(a) * d; if (X > 0 && X < W && Y < H) o.push([X, Y]); } return o; };
export function weigh(P, w, f) { let m = -1e9; const l = P.map((p, i) => { const q = Math.log(w[i] + 1e-300) + f(p); if (q > m) m = q; return q; }); let s = 0; l.forEach((q, i) => { s += w[i] = Math.exp(q - m); }); let e = 0; for (let i = 0; i < w.length; i++) { w[i] /= s; e += w[i] * w[i]; } return 1 / e; }
const LIM = [[4, 96], [6, 56], [6, 28], [2.5, 13], [-1, 1]];
export function resample(P, w, R, j = 1) { const n = P.length, Q = []; let c = w[0], i = 0; const u = R() / n; for (let q = 0; q < n; q++) { while (u + q / n > c && i < n - 1) c += w[++i]; const s = [1, .8, .7, .4, .035]; Q.push(P[i].map((v, d) => clamp(v + R.gauss(0, s[d % 5] * j), ...LIM[d % 5]))); } w.fill(1 / n); return Q; }
export const lik = (p, pts, z, e) => { let l = 0; for (let i = 0; i < pts.length; i++) l += Math.log(ore(p, pts[i][0], pts[i][1]) === z[i] ? 1 - e : e); return l; };
// Рудник: триъгълник с дъно d под x и борд 45–50°. Стойност на руда и цена на скала за m².
export function profit(p, x, d, V, C) { if (d < 2) return 0; let o = 0, a = 0; for (let y = 1; y < d; y += 2) for (let X = x - (d - y) - 3; X <= x + (d - y) + 3; X += 2) { if (X < 0 || X > W) continue; a += 4; if (ore(p, X, y)) o += 4; } return o * V - a * C; }
