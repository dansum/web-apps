// Физика на мотора: наклонът определя завоя (a = g·tan φ), а „кръгът на триене“ дели сцеплението
// между завиване, газ и спирачка. Всичко е в СИ. Работи и в Node (виж tests/).
import { tr } from './lang.js';
import { HALF, project, toWorld, heightAt, surfaceAt, at } from './tracks.js';
import { clamp, damp, lerp, mod, smooth, wrapAngle } from './util.js';

const G = 9.81, MASS = 245, POWER = 212000, DRAG = 0.262;
const GEAR_TOP = [36, 49, 62, 74, 86, 99];         // м/с при максимални обороти
export const MAX_LEAN = 1.02;                      // ~58°
export const RPM_MAX = 17500;
const SURF = {
  road:   { lat: 1.62 * G, lon: 1.22 * G, drag: 0,   rough: 0 },
  kerb:   { lat: 1.40 * G, lon: 1.05 * G, drag: 0,   rough: 0.35 },
  runoff: { lat: 1.25 * G, lon: 1.00 * G, drag: 0.6, rough: 0.1 },
  grass:  { lat: 0.55 * G, lon: 0.40 * G, drag: 2.6, rough: 0.8 },
  gravel: { lat: 0.45 * G, lon: 0.42 * G, drag: 6.0, rough: 1 },
};
// Нива на помощ за всеки играч
export const ASSIST = { full: 2, normal: 1, off: 0 };

export const KEYS = { free: 0.25, hold: 0.8, key: 0.3, away: 0.6 };   // помощ при клавиши на „Стандартна“
// Докъде може да наклони пилотът при тази скорост
const leanCap = v => MAX_LEAN * smooth(0.5, 11, v) * (1 - 0.3 * smooth(48, 85, v));

// ── Линията за помощ ──
// Най-късното спиране, което моторът наистина може: същите сили като в step(), с малък запас за реакция
// и по-голям при наклон, защото там спирачката хваща слабо и закъснението не се наваксва.
const BRAKE = 0.95, CORNER = 0.88;
const brakeAt = (v, k) => {
  const use = clamp(v * v * Math.abs(k) / SURF.road.lat, 0, 1), grip = SURF.road.lon * Math.sqrt(Math.max(0.05, 1 - use * use * 0.92));
  return Math.min(12.2, grip * 0.96);
};
const dragAt = v => DRAG / MASS * 1.12 * v * v + 1.3 * smooth(2, 12, v);
export function guideProfile(T) { // най-високата скорост във всяка точка, от която още може да се влезе в следващите завои
  const { n, ds } = T, k = T.klineRaw, u = new Float32Array(n);
  for (let i = 0; i < n; i++) { const c = Math.max(Math.abs(k[i]), 1e-4); let v = 94; for (let q = 0; q < 12; q++) v = lerp(v, Math.min(94, Math.sqrt(CORNER * Math.min(SURF.road.lat, G * Math.tan(leanCap(v))) / c)), 0.6); u[i] = v; }
  for (let i = 2 * n - 1; i >= 0; i--) {
    const a = i % n, b = (a + 1) % n, v = u[b], kk = Math.abs(k[a]) * 1.3, use = Math.min(1, v * v * kk / SURF.road.lat), dec = BRAKE * (1 - 0.55 * use) * brakeAt(v, kk) + dragAt(v) + G * T.slope[a];
    u[a] = Math.min(u[a], Math.sqrt(v * v + 2 * Math.max(1, dec) * ds));
  }
  return u;
}
// Какво да прави пилотът напред при сегашната си скорост. out[j]: −1 = пълна спирачка … 0 = задръж … 1 = пълна газ.
export function plan(T, s, v, out, m) {
  const { n, ds } = T, P = T.vguide ||= guideProfile(T), i0 = Math.floor(mod(s, T.len) / ds); let u = Math.max(v, 3);
  for (let j = 0; j < m; j++) {
    const a = (i0 + j) % n, b = (a + 1) % n, k = T.klineRaw[a], g = G * T.slope[a], drag = dragAt(u), br = brakeAt(u, k);
    const use = clamp(u * u * Math.abs(k) / SURF.road.lat, 0, 1), go = Math.min(10.6, POWER * 0.95 / (MASS * Math.max(u, 8)), SURF.road.lon * Math.sqrt(1 - use * use * 0.92)) - DRAG / MASS * u * u - g;
    const soon = P[(a + 2 + Math.ceil(u * 0.8 / ds)) % n] < u; // скоро пак се спира: не подканяй за газ, а само задръж
    const next = clamp(P[b], Math.sqrt(Math.max(9, u * u - 2 * (br + drag + g) * ds)), Math.sqrt(Math.max(9, u * u + 2 * (soon ? Math.min(go, -drag - g) : go) * ds))), acc = (next * next - u * u) / (2 * ds);
    const need = acc + drag + g; // без газ и спирачка моторът сам губи drag + g
    out[j] = need < -0.8 ? -clamp(-need / br, 0, 1) : clamp((need + 0.8) / Math.max(1, go + drag + g), 0, 1); u = next;
  }
  return out;
}

export class Bike {
  constructor(track, id) {
    this.T = track; this.id = id;
    this.in = { steer: 0, throttle: 0, brake: 0 };
    this.proj = { i: 0, s: 0, d: 0 };
    this.assist = 1; this.powerK = 1; this.gripK = 1;
    this.place(0, 0);
    this.lap = 0; this.dist = 0;
  }
  place(s, d, v = 0) {
    const w = toWorld(this.T, s, d);
    this.x = w.x; this.z = w.z; this.y = w.y; this.h = w.h; this.v = v;
    this.lean = 0; this.leanRate = 0; this.slip = 0; this.pitch = 0; this.pitchV = 0; this.susp = 0;
    this.gear = 0; this.rpm = 4000; this.shift = 0; this.thr = 0; this.brk = 0; this.steer = 0; this.tuck = 0;
    this.state = 'ride'; this.crashT = 0; this.ghost = 0; this.over = 0; this.wheel = 0; this.surf = 'road';
    this.skid = 0; this.hit = 0; this.lat = 0; this.lon = 0; this.shake = 0; this.crashSide = 1; this.draft = 0;
    project(this.T, this.x, this.z, -1, this.proj);
    this.s = this.proj.s; this.d = this.proj.d;
  }
  crash(why = '') {
    if (this.state === 'crash' || this.ghost > 0) return;
    this.state = 'crash'; this.crashT = 0; this.crashWhy = why; this.crashSide = this.lean >= 0 ? 1 : -1; this.crashes = (this.crashes || 0) + 1;
    this.vx = Math.sin(this.h) * this.v; this.vz = Math.cos(this.h) * this.v; this.spin = this.crashSide * (0.6 + this.v * 0.03);
    this.hit = 1;
  }
  step(dt) {
    const T = this.T;
    this.hit = Math.max(0, this.hit - dt * 3);
    if (this.ghost > 0) this.ghost -= dt;
    if (this.state === 'crash') return this.stepCrash(dt);
    const inp = this.in, v = this.v, S = SURF[this.surf], k = at(T, T.k, this.s);
    let steer = inp.steer, thr = inp.throttle, brk = inp.brake;
    const herr = wrapAngle(this.h - T.h[this.proj.i]);

    // Посоката, която би държала мотора на линията: пълната помощ я следва, стандартната само подсказва
    const la = 5 + v * 0.42, tgt = this.assist > 0 ? wrapAngle(Math.atan2(...this.aim(la, 0.55)) - this.h) : 0;
    const guide = this.assist > 0 && Math.abs(tgt) < 1.2 ? clamp(Math.atan(v * v * 2 * Math.sin(tgt) / la / G) / MAX_LEAN, -1, 1) : 0;
    if (this.assist === 2) {                       // пълна помощ: дозира спирачката и води леко към линията
      const need = this.brakeNeed();
      if (need > 0.1) { thr = 0; brk = Math.max(brk, need); }
      steer = clamp(steer * 0.45 + guide * 0.92, -1, 1);
    } else if (this.assist === 1 && inp.digital && !this.isAI && this.surf !== 'gravel') {
      // Клавиш или копче е „всичко или нищо“: натискът казва накъде, а помощта дозира колко
      const K = KEYS, w = Math.abs(steer);
      steer = w < 0.04 ? guide * K.free : steer * guide > 0 ? clamp(steer * K.key + guide * (K.free + (K.hold - K.free) * w), -1, 1) : steer * K.away;
    } else if (this.assist === 1 && !this.isAI && steer * guide > 0) {
      steer = clamp(steer * 0.78 + guide * 0.3, -1, 1);     // при завой в правилната посока леко намества наклона
    } else if (this.assist === 1 && Math.abs(steer) < 0.04 && Math.abs(k) < 0.003 && this.surf === 'road') {
      steer = clamp(-herr * 1.1, -0.25, 0.25);     // на правата се изправя сам
    }
    this.thr = damp(this.thr, thr, 14, dt); this.brk = damp(this.brk, brk, 16, dt); this.steer = steer;

    // Наклон: по-мудна смяна при висока скорост (жироскопичен ефект)
    const maxLean = (this.isAI ? MAX_LEAN * smooth(0.5, 11, v) : leanCap(v)) * (S.rough > 0.5 ? 0.5 : 1);
    const rate = lerp(2.7, 1.55, smooth(20, 85, v));
    const want = clamp((steer * maxLean - this.lean) * 7, -rate, rate);
    this.leanRate = damp(this.leanRate, want, 16, dt);
    this.lean += this.leanRate * dt;

    // Предавки и двигател
    const top = GEAR_TOP[this.gear], frac = v / top;
    if (this.shift > 0) this.shift -= dt;
    else if (frac > 0.965 && this.gear < 5 && this.thr > 0.1) { this.gear++; this.shift = 0.07; }
    else if (this.gear > 0 && v < GEAR_TOP[this.gear - 1] * 0.8) { this.gear--; this.shift = 0.06; }
    const clutch = this.gear === 0 && v < 12 ? 5000 + this.thr * 6500 : 0;
    this.rpm = damp(this.rpm, Math.max(clutch, 1800, RPM_MAX * v / GEAR_TOP[this.gear]), 22, dt);
    const rn = this.rpm / RPM_MAX, curve = clamp(0.55 + 0.75 * rn - 0.32 * rn * rn, 0, 1);

    // Надлъжни сили
    const latMax = S.lat * this.gripK, lonMax = S.lon * this.gripK;
    let latWant = G * Math.tan(this.lean);
    const use = clamp(Math.abs(latWant) / latMax, 0, 1), avail = lonMax * Math.sqrt(Math.max(0.05, 1 - use * use * 0.92));
    let drive = this.shift > 0 ? 0 : Math.min(10.6, POWER * this.powerK * curve / (MASS * Math.max(v, 8))) * this.thr;
    let brake = this.brk * 12.2 * smooth(0, 1.5, v);
    let over = 0;
    if (drive > avail) { over = (drive - avail) / lonMax; if (this.assist > 0) drive = avail; }
    if (brake > avail) { over = Math.max(over, (brake - avail) / lonMax); if (this.assist > 0) brake = avail * 0.96; }
    if (Math.abs(latWant) > latMax) { over = Math.max(over, Math.abs(latWant) / latMax - 1); latWant = Math.sign(latWant) * latMax; }
    const dragK = DRAG / MASS * (1 - 0.3 * this.draft) * (this.thr > 0.9 ? 1 : 1.12);
    const engineBrake = (1 - this.thr) * 1.3 * smooth(2, 12, v);
    const a = drive - brake - dragK * v * v - engineBrake - S.drag * smooth(0, 8, v) * (0.4 + v * 0.03) - G * T.slope[this.proj.i] * Math.cos(herr);
    this.v = clamp(v + a * dt, 0, 101);
    if (this.v < 0.4 && this.thr < 0.05) this.v = 0;
    this.lon = damp(this.lon, a, 12, dt); this.lat = latWant;

    // Приплъзване: видим занос; без помощи преминаването на границата води до падане
    const slide = over * (this.lean >= 0 ? 1 : -1) * 0.35 * smooth(6, 20, v);
    this.slip = damp(this.slip, clamp(slide, -0.4, 0.4), over > 0.02 ? 5 : 7, dt);
    this.skid = damp(this.skid, clamp(over * 2.2, 0, 1) + (this.brk > 0.9 && v > 25 ? 0.12 : 0), 10, dt);
    const risky = Math.abs(this.lean) > 0.5 && v > 12;
    if (this.assist === 0) {
      this.over = over > 0.1 && risky ? this.over + dt * (1 + over * 3) : Math.max(0, this.over - dt * 2);
      if (this.over > 0.55) return this.crash(tr('Загубено сцепление'));
    }
    // На трева или чакъл има кратък гратис да изправиш мотора; без помощи е почти никакъв
    this.loose = S.rough > 0.7 && Math.abs(this.lean) > 0.62 && v > 16 ? (this.loose || 0) + dt : 0;
    if (this.assist < 2 && this.loose > (this.assist ? inp.digital ? 0.9 : 0.45 : 0.08)) return this.crash(tr('Падане извън асфалта'));

    // Завиване
    const vv = Math.max(this.v, 4);
    let yaw = latWant / vv;
    if (this.v < 11) yaw = lerp(steer * this.v / 5.5, yaw, smooth(5, 11, this.v));   // ниска скорост: кормило
    this.h = wrapAngle(this.h + yaw * dt);
    const dir = this.h;
    this.x += Math.sin(dir) * this.v * dt; this.z += Math.cos(dir) * this.v * dt;
    this.wheel += this.v * dt / 0.32;

    this.locate(dt);
    this.wall(herr);

    // Окачване, вдигане на предницата
    const wheelie = clamp((drive - 8.6) * 0.055, 0, 0.16) * (this.gear < 3 ? 1 : 0.3) * (1 - use), stop = clamp((brake - 9.8) * 0.035, 0, 0.05);
    this.pitchV += ((wheelie - stop - this.pitch) * 60 - this.pitchV * 11) * dt; this.pitch += this.pitchV * dt;
    this.susp = damp(this.susp, clamp(-a / 12, -1, 1), 9, dt);
    this.tuck = damp(this.tuck, this.thr > 0.6 && Math.abs(this.lean) < 0.35 && this.v > 32 && this.brk < 0.1 ? 1 : 0, 4, dt);
    this.shake = damp(this.shake, S.rough * smooth(3, 30, this.v) + 0.12 * smooth(55, 95, this.v), 10, dt);
  }
  // Посока към точка от състезателната линия (w: 0 = само ос, 1 = само линия) като [dx, dz]
  aim(dist, w = 1, off = 0) {
    const T = this.T, s = this.s + dist, i = Math.floor(mod(s, T.len) / T.ds) % T.n;
    const d = clamp(T.line[i] * w + off, -HALF + 0.8, HALF - 0.8);
    return [at(T, T.x, s) + T.tz[i] * d - this.x, at(T, T.z, s) - T.tx[i] * d - this.z];
  }
  // Колко спирачка трябва, за да спазим профила на скоростта напред
  brakeNeed(kv = 0.97) {
    const T = this.T, v = this.v; let need = 0;
    for (let q = 4; q < 14 + v * v / 15; q += 8) {
      const vt = T.vbrake[Math.floor(mod(this.s + q, T.len) / T.ds) % T.n] * kv;
      if (vt < v) need = Math.max(need, (v * v - vt * vt) / (2 * (q + 6)) / 10.4);
    }
    return need > (this.helping ? 0.25 : 0.6) ? (this.helping = true, clamp(need, 0, 1)) : (this.helping = false, 0);
  }
  locate(dt) {
    const T = this.T, old = this.s;
    project(T, this.x, this.z, this.proj.i, this.proj);
    this.s = this.proj.s; this.d = this.proj.d;
    let ds = this.s - old;
    if (ds > T.len / 2) ds -= T.len; else if (ds < -T.len / 2) ds += T.len;
    this.dist += ds;
    this.surf = surfaceAt(T, this.s, this.d);
    const y = heightAt(T, this.s, this.d);
    this.y = damp(this.y, y, 40, dt);
  }
  wall(herr) {
    const T = this.T, L = this.d > 0, lim = (L ? T.extL : T.extR)[this.proj.i] - 1.7;
    if (Math.abs(this.d) <= lim) return;
    const into = Math.sin(herr) * (L ? 1 : -1) * this.v;    // скорост към мантинелата
    const i = this.proj.i, push = (Math.abs(this.d) - lim) * (L ? -1 : 1);
    this.x += T.tz[i] * push; this.z -= T.tx[i] * push; this.d += push;
    if (into > 9 && this.assist < 2) { this.crash(tr('Удар в мантинелата')); return; }
    if (into > 0) {
      this.h = wrapAngle(T.h[i] + (L ? -1 : 1) * 0.06); this.v *= clamp(1 - into * 0.05, 0.35, 0.97); this.hit = Math.max(this.hit, clamp(into / 9, 0.15, 1));
      this.lean *= 0.5;
    }
  }
  stepCrash(dt) {
    this.crashT += dt;
    const sp = Math.hypot(this.vx, this.vz), dec = (this.surf === 'gravel' ? 11 : this.surf === 'grass' ? 7 : 6.5) * dt, f = sp > dec ? (sp - dec) / sp : 0;
    this.vx *= f; this.vz *= f; this.v = sp * f;
    this.x += this.vx * dt; this.z += this.vz * dt; this.h = wrapAngle(this.h + this.spin * dt * smooth(0, 12, sp));
    this.lean = damp(this.lean, this.crashSide * 1.42, 7, dt); this.thr = 0; this.brk = 0; this.rpm = damp(this.rpm, 1500, 2, dt);
    this.pitch = damp(this.pitch, 0, 8, dt); this.skid = smooth(1, 10, sp); this.shake = 0; this.tuck = 0; this.slip = damp(this.slip, 0, 4, dt);
    this.locate(dt);
    const T = this.T, L = this.d > 0, i = this.proj.i, lim = (L ? T.extL : T.extR)[i] - 1.7;
    if (Math.abs(this.d) > lim) {
      const push = (Math.abs(this.d) - lim) * (L ? -1 : 1);
      this.x += T.tz[i] * push; this.z -= T.tx[i] * push; this.d += push;
      const vn = this.vx * T.tz[i] - this.vz * T.tx[i];
      if (vn * this.d > 0) { this.vx -= vn * 1.3 * T.tz[i]; this.vz += vn * 1.3 * T.tx[i]; this.vx *= 0.7; this.vz *= 0.7; }
    }
    if (this.crashT > 2.8) {
      const keep = this.dist, g = this.gear, n = this.crashes;
      this.place(this.s, clamp(this.d, -4, 4), 12); this.dist = keep; this.ghost = 2.5; this.crashes = n; this.gear = Math.min(g, 0);
    }
  }
}

// Сблъсъци между мотори: леко отблъскване настрани; силен удар събаря.
export function collide(bikes) {
  for (let i = 0; i < bikes.length; i++) for (let j = i + 1; j < bikes.length; j++) {
    const a = bikes[i], b = bikes[j];
    if (a.state !== 'ride' || b.state !== 'ride' || a.ghost > 0 || b.ghost > 0) continue;
    const dx = b.x - a.x, dz = b.z - a.z;
    if (dx * dx + dz * dz > 5) continue;
    const c = Math.cos(a.h), s = Math.sin(a.h), lon = dx * s + dz * c, lat = dx * c - dz * s;
    if (Math.abs(lon) > 1.95 || Math.abs(lat) > 0.72) continue;
    if (Math.abs(lon) > 1.35) {                    // опашка–гума
      const [r, f] = lon > 0 ? [a, b] : [b, a], dv = r.v - f.v, p = (1.95 - Math.abs(lon)) * 0.5;
      r.x -= Math.sin(r.h) * p; r.z -= Math.cos(r.h) * p; r.locate(0.01);
      if (dv > 0) { r.v -= dv * 0.7; f.v += dv * 0.25; if (dv > 18) r.crash(tr('Удар отзад')); r.hit = Math.max(r.hit, clamp(dv / 14, 0.1, 1)); }
    } else {
      const p = (0.72 - Math.abs(lat)) * 0.5 * (lat >= 0 ? 1 : -1);
      a.x -= c * p; a.z += s * p; b.x += c * p; b.z -= s * p; a.locate(0.01); b.locate(0.01);
      a.h -= p * 0.05; b.h += p * 0.05; a.hit = Math.max(a.hit, 0.2); b.hit = Math.max(b.hit, 0.2);
    }
  }
}
export function drafting(bikes) {
  for (const a of bikes) {
    let d = 0;
    if (a.v > 35) for (const b of bikes) {
      if (a === b) continue;
      const dx = b.x - a.x, dz = b.z - a.z, lon = dx * Math.sin(a.h) + dz * Math.cos(a.h), lat = dx * Math.cos(a.h) - dz * Math.sin(a.h);
      if (lon > 1.5 && lon < 28 && Math.abs(lat) < 1.6) d = Math.max(d, 1 - lon / 32);
    }
    a.draft = damp(a.draft, d, 3, 1 / 120);
  }
}
