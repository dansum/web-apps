// Описание на пистите и превръщането им в гъсто семплирана осова линия.
// Върховете са [x, y, радиус на завоя, надморска височина] върху карта: x надясно, y нагоре (в метри).
// В 3D света: x3 = -x, z3 = y. Положително отместване d = вляво от посоката на движение.
import { tr } from './lang.js';
import { REAL } from './realtracks.js';
import { BG } from './bgtracks.js';
import { clamp, lerp, mod, smooth } from './util.js';

export const HALF = 7;          // половин ширина на асфалта
export const KERB = 1.3;        // ширина на бордюра

export const TRACKS = [
  {
    id: 'cherno', name: tr('Черноморие'), sub: tr('Крайбрежна, бърза, ясен ден'),
    start: [-60, -300], seed: 11,
    pts: [
      [-560, -300, 75, 6], [430, -300, 95, 6], [600, -110, 60, 9], [420, 20, 46, 12],
      [520, 210, 70, 15], [330, 360, 62, 18], [130, 190, 85, 15], [-20, 330, 55, 17],
      [-210, 250, 95, 14], [-300, 60, 42, 11], [-120, -60, 38, 9], [-190, -165, 36, 8],
      [-420, -110, 80, 9], [-560, 60, 50, 10], [-720, -60, 70, 8],
    ],
  },
  {
    id: 'rila', name: tr('Рила'), sub: tr('Планинска, с денивелация, залез'),
    start: [-60, -330], seed: 23, reverse: true,
    pts: [
      [-330, -330, 60, 20], [340, -330, 50, 24], [420, -150, 75, 33], [250, -40, 40, 40],
      [400, 110, 58, 50], [350, 330, 80, 58], [110, 390, 48, 62], [60, 200, 45, 56],
      [-90, 130, 52, 50], [-60, 330, 44, 52], [-260, 420, 65, 46], [-430, 270, 85, 38],
      [-360, 60, 60, 32], [-180, -20, 42, 30], [-230, -170, 45, 26], [-470, -160, 55, 22],
    ],
  },
  {
    id: 'desert', name: tr('Пустинна нощ'), sub: tr('Нощна, под прожектори, много широка'),
    start: [80, -280], seed: 37,
    pts: [
      [-520, -280, 65, 3], [560, -280, 58, 3], [640, -60, 48, 5], [440, -20, 55, 6],
      [470, 200, 90, 8], [240, 330, 70, 9], [60, 170, 58, 7], [180, 0, 40, 5],
      [20, -110, 45, 4], [-140, 40, 75, 5], [-110, 300, 60, 8], [-370, 370, 80, 9],
      [-480, 170, 50, 6], [-330, 40, 40, 5], [-460, -110, 48, 4], [-650, -130, 45, 3],
    ],
  },
  // Истински трасета: измерена ос и релеф, а околността е измислена. theme – чий свят ползват; hills и mts – хълмове наблизо и планини на хоризонта.
  { id: 'samokov', name: tr('Самоков'), sub: tr('Истинска писта в България: A1 Motor Park в полето под Рила'), seed: 61, real: true, theme: 'rila', hills: 0.12, mts: 0.9, mood: { sun: [-0.4, 0.62, -0.5], zen: '#2a68ba', hor: '#bfd6e8', gnd: '#7d8a80', sunC: '#fff2da', cloud: 0.42, cloudC: '#ffffff', fog: '#bacfde', glow: '#ffe9c4', exp: 0.86 } },
  { id: 'varna', name: tr('Варна'), sub: tr('По улиците на центъра: „Приморски“, „Сливница“, „Мария Луиза“, „Бачо Киро“ и „Девня“'), seed: 67, real: true, city: true, theme: 'cherno', palms: 0.04, hills: 0, mts: 0.25, run: '#77797c', mood: { sun: [-0.6, 0.6, -0.45], cloud: 0.4, sunC: '#fff0d4', fogD: 0.0005 } },
  { id: 'catalunya', name: tr('Каталуния'), sub: tr('Истинско трасе в Испания: дълга права и бързи завои'), seed: 41, real: true, theme: 'cherno', sea: false, hills: 0.8, mts: 0.8, mood: { sun: [0.5, 0.55, 0.45], cloud: 0.38, hor: '#c3d6e4', sunC: '#fff0d2' } },
  { id: 'spielberg', name: tr('Шпилберг'), sub: tr('Истинско трасе в Австрия: малко завои, стръмни изкачвания'), seed: 43, real: true, theme: 'rila', hills: 0.9, mts: 1, mood: { sun: [-0.55, 0.6, 0.42], zen: '#2a66b8', hor: '#bcd6ea', gnd: '#7d8a80', sunC: '#fff3de', cloud: 0.5, cloudC: '#ffffff', fog: '#b9cfdf', glow: '#ffe9c4', exp: 0.86 } },
  { id: 'silverstone', name: tr('Силвърстоун'), sub: tr('Истинско трасе във Великобритания: равно, дълго и много бързо'), seed: 47, real: true, theme: 'cherno', sea: false, hills: 0.12, mts: 0.1, mood: { cloud: 0.72, zen: '#5f83ad', hor: '#ccd6dd', cloudC: '#eef1f4', sunI: 3.4, env: 1, fog: '#c3cfd8', glow: '#fff4e0' } },
  { id: 'austin', name: tr('Остин'), sub: tr('Истинско трасе в САЩ: стръмен първи завой и дълга права'), seed: 53, real: true, theme: 'cherno', sea: false, hills: 0.3, mts: 0.12, mood: { sun: [0.4, 0.75, 0.3], cloud: 0.3, zen: '#2467bd', hor: '#c8d9e6', sunC: '#fff2da' } },
  { id: 'sepang', name: tr('Сепанг'), sub: tr('Истинско трасе в Малайзия: широки завои сред палми'), seed: 59, real: true, theme: 'cherno', sea: false, palms: 0.7, hills: 0.5, mts: 0.5, mood: { sun: [-0.35, 0.8, 0.3], cloud: 0.6, zen: '#3b78b8', hor: '#d3dfe2', fog: '#c6d6da', fogD: 0.0006 } },
];

const path = def => {
  if (def.real) { const a = REAL[def.id] || BG[def.id], p = []; for (let i = 0; i < a.length; i += 3) p.push([a[i], a[i + 1], a[i + 2]]); return p; }
  return fillet(def.reverse ? def.pts.slice().reverse() : def.pts);
};
// Само очертание и дължина, за картите в менюто: цялата писта се смята чак когато се избере
export function outline(def) { const [p, len] = resample(path(def), 12); return { p, len }; }

function fillet(pts) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[mod(i - 1, n)], [x, y, r, h] = pts[i], [qx, qy] = pts[(i + 1) % n];
    let ax = px - x, ay = py - y, bx = qx - x, by = qy - y;
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    ax /= la; ay /= la; bx /= lb; by /= lb;
    const ang = Math.acos(clamp(ax * bx + ay * by, -1, 1));
    const tan = Math.tan(ang / 2), t = Math.min(r / tan, la * 0.49, lb * 0.49), R = t * tan;
    const mx = ax + bx, my = ay + by, ml = Math.hypot(mx, my), c = R / Math.sin(ang / 2);
    const cx = x + mx / ml * c, cy = y + my / ml * c;
    const a0 = Math.atan2(y + ay * t - cy, x + ax * t - cx);
    let da = Math.atan2(y + by * t - cy, x + bx * t - cx) - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const k = Math.max(4, Math.ceil(Math.abs(da) * R / 2));
    for (let j = 0; j <= k; j++) out.push([cx + R * Math.cos(a0 + da * j / k), cy + R * Math.sin(a0 + da * j / k), h]);
  }
  return out;
}

function resample(p, step) {
  const n = p.length, cum = [0];
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = cum[n], N = Math.round(L / step), out = [];
  for (let i = 0, j = 0; i < N; i++) {
    const s = i * L / N;
    while (cum[j + 1] < s) j++;
    const a = p[j], b = p[(j + 1) % n], t = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
    out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]);
  }
  return [out, L];
}

export function blur(a, w, passes = 3) {
  const n = a.length;
  let src = Float64Array.from(a);
  for (let p = 0; p < passes; p++) {
    const dst = new Float64Array(n);
    let sum = 0;
    for (let j = -w; j <= w; j++) sum += src[mod(j, n)];
    for (let i = 0; i < n; i++) { dst[i] = sum / (2 * w + 1); sum += src[(i + w + 1) % n] - src[mod(i - w, n)]; }
    src = dst;
  }
  return src;
}

export function buildTrack(def) {
  const src = path(def), start = def.start || src[0]; let [p] = resample(src, 2);
  const bx = blur(p.map(q => q[0]), 4, 2), by = blur(p.map(q => q[1]), 4, 2);
  p = p.map((q, i) => [bx[i], by[i], q[2]]);
  let L;
  [p, L] = resample(p, 2);
  // Завъртаме списъка така, че s = 0 да е на стартовата линия.
  let best = 0, bd = 1e9;
  p.forEach((q, i) => { const d = Math.hypot(q[0] - start[0], q[1] - start[1]); if (d < bd) { bd = d; best = i; } });
  p = p.slice(best).concat(p.slice(0, best));
  const n = p.length, ds = L / n, F = () => new Float32Array(n);
  const T = { def, n, ds, len: L, x: F(), z: F(), y: null, tx: F(), tz: F(), h: F(), k: null, bank: F(), slope: F(),
    extL: F(), extR: F(), kerbL: F(), kerbR: F(), asphL: F(), asphR: F(), gravL: F(), gravR: F(), line: null, vline: null };
  for (let i = 0; i < n; i++) { T.x[i] = -p[i][0]; T.z[i] = p[i][1]; }
  T.y = Float32Array.from(blur(p.map(q => q[2]), 22, 3));
  for (let i = 0; i < n; i++) {
    const a = mod(i - 1, n), b = (i + 1) % n;
    const dx = T.x[b] - T.x[a], dz = T.z[b] - T.z[a], l = Math.hypot(dx, dz);
    T.tx[i] = dx / l; T.tz[i] = dz / l; T.h[i] = Math.atan2(dx, dz);
    T.slope[i] = (T.y[b] - T.y[a]) / (2 * ds);
  }
  const k = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let d = T.h[(i + 1) % n] - T.h[mod(i - 1, n)];
    if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    k[i] = d / (2 * ds);
  }
  T.k = Float32Array.from(blur(k, 3, 2));
  const kb = blur(T.k, 12, 2);
  for (let i = 0; i < n; i++) T.bank[i] = clamp(-kb[i] * 4.2, -0.085, 0.085);

  // Бордюри: от вътрешната страна при върха, от външната на входа и изхода.
  const kl = F(), kr = F(), outL = F(), outR = F();
  for (let i = 0; i < n; i++) {
    const c = T.k[i];
    if (Math.abs(c) > 0.0055) {
      if (def.city && Math.abs(c) < 0.022) continue;   // в града състезателни бордюри има само в острите завои
      (c > 0 ? kl : kr)[i] = 1;
      const o = c > 0 ? kr : kl, w = c > 0 ? outR : outL;
      const nextStraight = Math.abs(T.k[(i + 6) % n]) < 0.0055, prevStraight = Math.abs(T.k[mod(i - 6, n)]) < 0.0055;
      if (nextStraight) for (let j = -8; j < 16; j++) o[mod(i + j, n)] = 1;
      if (prevStraight) for (let j = -12; j < 4; j++) o[mod(i + j, n)] = 1;
      for (let j = -28; j < 34; j++) w[mod(i + j, n)] = 1;
    }
  }
  T.kerbL.set(blur(kl, 2, 1)); T.kerbR.set(blur(kr, 2, 1));
  const wl = blur(outL, 12, 2), wr = blur(outR, 12, 2);
  // Ширина на зоната до мантинелата, ограничена от съседните участъци.
  for (const [ext, w, sg] of [[T.extL, wl, 1], [T.extR, wr, -1]]) {
    for (let i = 0; i < n; i++) {
      let e = def.city ? 11 : 15 + 14 * w[i];   // в града мантинелата е до тротоара
      const nx = T.tz[i] * sg, nz = -T.tx[i] * sg;
      for (let d = 9; d <= e; d += 1) {
        const X = T.x[i] + nx * (d + 1.5), Z = T.z[i] + nz * (d + 1.5);
        let m = 1e9;
        for (let j = 0; j < n; j += 2) { const q = (T.x[j] - X) ** 2 + (T.z[j] - Z) ** 2; if (q < m) m = q; }
        if (Math.sqrt(m) < d + 0.9) { e = d; break; }
      }
      ext[i] = e;
    }
    // минимум в околност + изглаждане, за да няма резки стъпки
    const m = ext.slice();
    for (let i = 0; i < n; i++) for (let j = -5; j <= 5; j++) m[i] = Math.min(m[i], ext[mod(i + j, n)]);
    ext.set(blur(m, 3, 1));
  }
  for (let i = 0; i < n; i++) {
    T.asphL[i] = smooth(0.05, 0.35, wl[i]); T.asphR[i] = smooth(0.05, 0.35, wr[i]);
    T.gravL[i] = smooth(0.25, 0.7, wl[i]); T.gravR[i] = smooth(0.25, 0.7, wr[i]);
  }
  if (def.city) { T.asphL.fill(1); T.asphR.fill(1); T.gravL.fill(0); T.gravR.fill(0); for (const [q, sg] of [['tyreL', -1], ['tyreR', 1]]) { const m = F(); for (let i = 0; i < n; i++) if (T.k[i] * sg > 0.014) for (let j = -14; j < 14; j++) m[mod(i + j, n)] = 1; T[q] = m; } }
  racingLine(T);
  T.gridSlot = i => ({ s: L - 9 - i * 8.5, d: [3.6, 0, -3.6][i % 3] });
  return T;
}

// Състезателна линия: минимизираме огъването на крива, чиито точки се плъзгат по напречната ос.
function racingLine(T) {
  const { n, ds } = T, lim = HALF - 1.1;
  const step = 4, m = Math.floor(n / step), d = new Float64Array(m);
  const id = j => mod(j, m) * step;
  const X = new Float64Array(m), Z = new Float64Array(m);
  const upd = j => { const i = id(j); X[j] = T.x[i] + T.tz[i] * d[j]; Z[j] = T.z[i] - T.tx[i] * d[j]; };
  for (let j = 0; j < m; j++) upd(j);
  for (let it = 0; it < 2600; it++) {
    const w = it < 1200 ? 3 : it < 2000 ? 2 : 1;
    for (let j = 0; j < m; j++) {
      const a = mod(j - w, m), b = (j + w) % m, a2 = mod(j - 2 * w, m), b2 = (j + 2 * w) % m, i = id(j);
      const gx = (4 * (X[a] + X[b]) - X[a2] - X[b2]) / 6 - X[j], gz = (4 * (Z[a] + Z[b]) - Z[a2] - Z[b2]) / 6 - Z[j];
      d[j] = clamp(d[j] + 0.9 * (gx * T.tz[i] - gz * T.tx[i]), -lim, lim);
      upd(j);
    }
  }
  const full = new Float64Array(n);
  for (let i = 0; i < n; i++) { const j = i / step, a = Math.floor(j) % m, b = (a + 1) % m; full[i] = lerp(d[a], d[b], j - Math.floor(j)); }
  T.line = Float32Array.from(blur(full, 5, 2));
  T.klineRaw = lineCurvature(T, T.line);
  T.vline = speedProfile(T, T.klineRaw, 1.25 * 9.81, 9.5);
  T.vbrake = speedProfile(T, T.klineRaw, 1.25 * 9.81, 9.5, false);   // само таван от завои и спиране
  let t = 0; for (let i = 0; i < n; i++) t += ds / T.vline[i];
  T.par = t;
}

function lineCurvature(T, line) {
  const { n } = T, k = new Float64Array(n), w = 4;
  const px = i => T.x[i] + T.tz[i] * line[i], pz = i => T.z[i] - T.tx[i] * line[i];
  for (let i = 0; i < n; i++) {
    const a = mod(i - w, n), b = (i + w) % n;
    const ux = px(i) - px(a), uz = pz(i) - pz(a), vx = px(b) - px(i), vz = pz(b) - pz(i);
    k[i] = Math.atan2(vx * uz - vz * ux, ux * vx + uz * vz) / ((Math.hypot(ux, uz) + Math.hypot(vx, vz)) / 2);
  }
  return Float32Array.from(blur(k, 3, 2));
}

export function speedProfile(T, k, aLat, aBrake, accel = true) {
  const { n, ds } = T, v = new Float32Array(n);
  for (let i = 0; i < n; i++) v[i] = Math.min(94, Math.sqrt(aLat / Math.max(Math.abs(k[i]), 1e-4)));
  for (let i = 2 * n - 1; i >= 0; i--) { const a = i % n, b = (a + 1) % n; v[a] = Math.min(v[a], Math.sqrt(v[b] ** 2 + 2 * aBrake * ds)); }
  if (accel) for (let i = 0; i < 2 * n; i++) {
    const a = i % n, b = (a + 1) % n, acc = Math.max(0.3, Math.min(9, 860 / Math.max(v[a], 1)) - 0.0011 * v[a] ** 2);
    v[b] = Math.min(v[b], Math.sqrt(v[a] ** 2 + 2 * acc * ds));
  }
  return v;
}

// Линейна интерполация по дължината на пистата.
export function at(T, arr, s) { const f = mod(s, T.len) / T.ds, i = Math.floor(f) % T.n, j = (i + 1) % T.n; return lerp(arr[i], arr[j], f - Math.floor(f)); }

// Проекция на световна точка върху осовата линия; hint е предишният индекс (или -1 за пълно търсене).
export function project(T, x, z, hint, out) {
  const { n } = T;
  let bi = 0, bd = 1e18;
  if (hint < 0) { for (let i = 0; i < n; i++) { const q = (T.x[i] - x) ** 2 + (T.z[i] - z) ** 2; if (q < bd) { bd = q; bi = i; } } }
  else for (let j = -10; j <= 10; j++) { const i = mod(hint + j, n), q = (T.x[i] - x) ** 2 + (T.z[i] - z) ** 2; if (q < bd) { bd = q; bi = i; } }
  const rx = x - T.x[bi], rz = z - T.z[bi], along = clamp(rx * T.tx[bi] + rz * T.tz[bi], -T.ds, T.ds);
  out.i = bi; out.s = mod(bi * T.ds + along, T.len);
  out.d = rx * T.tz[bi] - rz * T.tx[bi];
  return out;
}

export function toWorld(T, s, d) {
  const x = at(T, T.x, s), z = at(T, T.z, s), i = Math.floor(mod(s, T.len) / T.ds) % T.n;
  return { x: x + T.tz[i] * d, z: z - T.tx[i] * d, y: heightAt(T, s, d), h: T.h[i], i };
}

export function heightAt(T, s, d) {
  let y = at(T, T.y, s) + clamp(d, -HALF - KERB, HALF + KERB) * at(T, T.bank, s);
  const a = Math.abs(d);
  if (a > HALF) {
    const kerb = at(T, d > 0 ? T.kerbL : T.kerbR, s);
    if (a < HALF + KERB) y += kerb * 0.06 * Math.min(1, (a - HALF) / 0.4);
    else y -= Math.min(0.35, (a - HALF - KERB) * 0.03);
  }
  return y;
}

export function surfaceAt(T, s, d) {
  const a = Math.abs(d);
  if (a <= HALF + 0.15) return 'road';
  const L = d > 0;
  if (a <= HALF + KERB && at(T, L ? T.kerbL : T.kerbR, s) > 0.5) return 'kerb';
  if (at(T, L ? T.asphL : T.asphR, s) > 0.5 && a < HALF + 6) return 'runoff';
  if (at(T, L ? T.gravL : T.gravR, s) > 0.5) return 'gravel';
  return 'grass';
}
