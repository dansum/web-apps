// Правила на състезанието: решетка, светофар, обиколки, класиране, финал. Без графика.
import { tr } from './lang.js';
import { Bike, collide, drafting } from './physics.js';
import { Driver } from './ai.js';
import { clamp, rng, wrapAngle } from './util.js';

export const DT = 1 / 120;
const NAMES = ['Орлов', 'Вихров', 'Рибейро', 'Танака', 'Маркети', 'Дюран', 'Халберг', 'Стоев', 'Феран', 'Кестлер', 'О’Брайън'].map(n => tr(n));
export const LEVELS = { easy: [0.8, 0.88], mid: [0.92, 0.97], hard: [0.98, 1.035] };

export class Race {
  constructor(track, { humans = 1, ai = 7, laps = 3, level = 'mid', assists = [1, 1], names = [] }) {
    this.T = track; this.laps = laps; this.humans = humans; this.time = 0; this.clock = 0; this.finished = false; this.solo = humans + ai === 1;
    const r = rng(track.def.seed * 97 + laps), [lo, hi] = LEVELS[level], total = humans + ai;
    this.bikes = [];
    for (let i = 0; i < total; i++) {
      const b = new Bike(track, i), human = i < humans;
      const slot = human ? Math.min(total - 1, Math.floor(total * 0.45) + i) : i - humans < Math.floor(total * 0.45) ? i - humans : i;
      const g = track.gridSlot(slot);
      b.place(g.s, g.d); b.dist = g.s - track.len; b.slot = slot;
      b.human = human; b.name = human ? names[i] || tr('Играч ' + (i + 1)) : NAMES[(i - humans) % NAMES.length];
      b.laps = []; b.best = null; b.lapStart = 0; b.done = null; b.maxLap = 0; b.wrong = 0; b.top = 0;
      if (human) b.assist = assists[i];
      else { const f = 1 - slot / total; b.driver = new Driver(b, lo + (hi - lo) * f + (r() - 0.5) * 0.015, i); b.react = 0.1 + r() * 0.25; b.powerK = 0.985; }
      this.bikes.push(b);
    }
    this.goAt = 3.6 + 1.2 * Math.random();
    this.phase = 'grid'; this.lights = 0; this.events = [];
    this.rank();
  }
  update(dt) {
    // равен брой подстъпки на кадър: без остатък, значи и без трептене на картината
    dt = Math.min(dt, 0.1); const n = Math.max(1, Math.ceil(dt / DT - 0.01));
    for (let i = 0; i < n; i++) this.tick(dt / n);
  }
  tick(dt) {
    this.clock += dt;
    if (this.phase === 'grid') {
      const l = clamp(Math.floor(this.clock / 0.68), 0, 5);
      if (l !== this.lights) { this.lights = l; this.events.push({ type: 'light', n: l }); }
      if (this.clock > this.goAt) { this.phase = 'race'; this.lights = 0; this.events.push({ type: 'go' }); }
      for (const b of this.bikes) { b.thr = b.driver ? 0.3 : b.in.throttle; b.rpm += (3500 + b.thr * 8500 - b.rpm) * dt * 8; }
      return;
    }
    this.time += dt;
    const lead = this.bikes.filter(b => b.human).reduce((m, b) => Math.max(m, b.dist), -1e9);
    for (const b of this.bikes) {
      if (b.driver || b.done != null) {
        if (!b.driver) { b.driver = new Driver(b, 0.75, b.id); b.human && (b.auto = true); }
        const gap = lead - b.dist;                 // лек „ластик“, за да има битка
        b.driver.update(dt, this.bikes, b.done != null ? -0.25 : clamp(gap / 9000, -0.03, 0.03));
        if (this.time < (b.react || 0)) b.in.throttle = 0;
      }
      const wasCrash = b.state;
      b.step(dt);
      if (wasCrash === 'ride' && b.state === 'crash') this.events.push({ type: 'crash', bike: b });
      this.timing(b, dt);
    }
    collide(this.bikes); drafting(this.bikes);
    this.rank();
    if (!this.finished && this.bikes.every(b => !b.human || b.done != null)) { this.finished = true; this.endClock = this.clock; this.events.push({ type: 'end' }); }
  }
  timing(b, dt) {
    if (b.done != null) return;
    b.top = Math.max(b.top, b.v);
    const lap = Math.floor(b.dist / this.T.len);
    if (lap > b.maxLap || (b.maxLap === 0 && lap === 0 && b.lap === 0)) {
      if (b.lap === 0) { b.lap = 1; b.lapStart = 0; }
      else {
        // точният момент на пресичане между две стъпки
        const t = this.time - (b.dist - lap * this.T.len) / Math.max(b.v, 1), lt = t - b.lapStart;
        b.laps.push(lt); b.lapStart = t; b.lap++;
        const rec = b.best == null || lt < b.best;
        if (rec) b.best = lt;
        if (b.laps.length >= this.laps) { b.done = t; this.events.push({ type: 'finish', bike: b, lap: lt, rec }); }
        else this.events.push({ type: 'lap', bike: b, lap: lt, rec });
      }
      b.maxLap = lap;
    }
    const wrong = Math.abs(wrapAngle(b.h - this.T.h[b.proj.i])) > 1.9 && b.v > 2;
    b.wrong = wrong ? b.wrong + dt : 0;
  }
  rank() {
    this.order = this.bikes.slice().sort((a, b) => a.done != null || b.done != null ? (a.done ?? 1e9) - (b.done ?? 1e9) : b.dist - a.dist);
    this.order.forEach((b, i) => { b.pos = i + 1; });
  }
  // Крайно класиране; незавършилите получават изчислено време
  results() {
    const total = this.laps * this.T.len;
    return this.order.map(b => ({ b, time: b.done ?? this.time + (total - b.dist) / (this.T.len / (this.T.par * 1.04)), est: b.done == null, best: b.best }));
  }
}
