// Компютърен съперник: следи състезателната линия, спира по профила на скоростта и изпреварва.
import { clamp, damp, wrapAngle, mod } from './util.js';
import { MAX_LEAN } from './physics.js';

export class Driver {
  constructor(bike, skill, seed) {
    this.b = bike; this.skill = skill; this.seed = seed; this.off = 0; this.t = seed * 7; if (!bike.human) { bike.assist = 1; bike.isAI = true; }
  }
  update(dt, bikes, rubber = 0) {
    const b = this.b, T = b.T, v = b.v;
    this.t += dt;
    if (b.state !== 'ride') return;
    // Избягване и изпреварване: търсим най-близкия отпред и сменяме траекторията
    let want = Math.sin(this.t * 0.23 + this.seed * 3) * 0.5, block = 0;
    for (const o of bikes) {
      if (o === b) continue;
      let gap = o.s - b.s; if (gap > T.len / 2) gap -= T.len; if (gap < -T.len / 2) gap += T.len;
      const lat = o.d - b.d;
      if (gap > -1.5 && gap < 6 + v * 0.35 && Math.abs(lat) < 1.9) {
        const closing = o.state !== 'ride' ? v : v - o.v;
        if (gap > 2.2 && closing < -1) continue;
        const side = (o.d + (lat > 0 ? -2.1 : 2.1)), room = Math.abs(side) < 6.2 ? side : o.d - (lat > 0 ? -2.1 : 2.1);
        want = room - T.line[b.proj.i];
        if (gap > 1.6 && gap < 5 && Math.abs(lat) < 0.9 && closing > 0.3) block = clamp(closing / 6 + 0.2, 0, 1);
      }
    }
    this.off = damp(this.off, clamp(want, -9, 9), 1.6, dt);
    const k = this.skill * (1 + rubber);
    const la = 6 + v * 0.36, [dx, dz] = b.aim(la, 1, this.off), a = wrapAngle(Math.atan2(dx, dz) - b.h), D = Math.hypot(dx, dz);
    b.in.steer = clamp(Math.atan(v * v * 2 * Math.sin(a) / D / 9.81) / MAX_LEAN + (v < 11 ? a * 2 : 0), -1, 1);
    // Скорост: газ до последния момент, после спирачка с хистерезис
    let need = 0, near = 1e9;
    for (let q = 2; q < 12 + v * v / 14; q += 6) {
      const vt = T.vbrake[Math.floor(mod(b.s + q, T.len) / T.ds) % T.n] * k;
      need = Math.max(need, (v * v - vt * vt) / (2 * (q + 4)));
      if (q < 6 + v * 0.35) near = Math.min(near, vt);
    }
    this.braking = need > (this.braking ? 2.5 : 7.6);
    if (this.braking) { b.in.brake = clamp(need / 10, 0.1, 1); b.in.throttle = 0; }
    else { b.in.brake = 0; b.in.throttle = clamp(0.35 + (near - v) * 0.4, 0, 1); }
    if (block) { b.in.throttle *= 0.4; b.in.brake = Math.max(b.in.brake, block * 0.5); }
  }
}
