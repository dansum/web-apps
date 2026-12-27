// Екранни уреди за един играч.
import { tr } from './lang.js';
import { clamp, fmtTime } from './util.js';
import { RPM_MAX } from './physics.js';
import { LIVERIES } from './bike3d.js';
import { streetAt } from './city.js';

const FONT = '"Sofia Sans Extra Condensed","Arial Narrow",Impact,sans-serif';
export class Hud {
  constructor(parent, i) {
    this.i = i; const e = this.el = document.createElement('div'); e.className = 'hud';
    e.innerHTML = '<div class="pos"><span class="p"></span><span class="l"></span></div><div class="times"><div class="c"></div><div class="b"></div></div><div class="msg"><span></span><small></small></div><div class="lamps" hidden><i></i><i></i><i></i><i></i><i></i></div><div class="gap"></div><div class="gauge"><canvas></canvas></div><div class="map"><canvas></canvas></div>';
    parent.append(e); const q = s => e.querySelector(s);
    Object.assign(this, { p: q('.p'), l: q('.l'), c: q('.c'), b: q('.b'), m: q('.msg span'), ms: q('.msg small'), lamps: q('.lamps'), gap: q('.gap'), gc: q('.gauge canvas'), mc: q('.map canvas') });
    this.txt = new Map(); this.msgT = 0;
  }
  set(el, s) { if (this.txt.get(el) !== s) { this.txt.set(el, s); el.textContent = s; } }
  place(x, y, w, h) {
    Object.assign(this.el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const m = Math.min(w, h), tch = this.el.classList.contains('has-touch'), g = tch ? clamp(m * 0.3, 92, 150) : clamp(m * 0.30, 118, 230), a = tch ? clamp(m * 0.24, 72, 130) : clamp(m * 0.27, 96, 210), d = Math.min(2, devicePixelRatio || 1);
    for (const [c, s] of [[this.gc, g], [this.mc, a]]) { c.width = c.height = s * d; c.style.width = c.style.height = s + 'px'; } this.base = null;
  }
  say(t, small = '', sec = 1.6) { this.set(this.m, t); this.set(this.ms, small); this.msgT = sec; }
  update(race, b, dt, unit = 1) {
    const n = race.bikes.length;
    if (this.pk !== b.pos + '/' + n) { this.pk = b.pos + '/' + n; this.p.innerHTML = race.solo ? '' : `${b.pos}<i>/${n}</i>`; }
    const lap = clamp(b.lap, 1, race.laps); if (this.lk !== lap) { this.lk = lap; this.l.innerHTML = `${tr('Обиколка')}<br><b>${lap}/${race.laps}</b>`; }
    this.set(this.c, fmtTime(race.phase === 'grid' ? 0 : b.done != null ? b.done : race.time - b.lapStart)); this.set(this.b, b.best == null ? '' : tr('Последна {0}, най-добра {1}', fmtTime(b.laps.at(-1)), fmtTime(b.best)));
    if (this.msgT > 0) { this.msgT -= dt; if (this.msgT <= 0) { this.set(this.m, ''); this.set(this.ms, ''); } }
    else if (b.wrong > 0.8) { this.set(this.m, tr('Обратна посока')); this.msgT = 0.3; }
    // в града показваме на коя улица си
    if (race.T.def.city && race.phase !== 'grid' && this.msgT <= 0) { const n = streetAt(race.T, b.s); if (n && n !== this.st) { this.st = n; this.set(this.ms, tr(n)); this.msgT = 2; } }
    this.lamps.hidden = race.phase !== 'grid'; if (race.phase === 'grid') [...this.lamps.children].forEach((e, i) => e.classList.toggle('on', i < race.lights));
    if (!race.solo && race.phase === 'race' && (this.gt = (this.gt || 0) - dt) <= 0) { this.gt = 0.4; const a = race.order[b.pos - 2], z = race.order[b.pos], f = (o, s) => o ? `${s}${(Math.abs(o.dist - b.dist) / Math.max(12, b.v)).toFixed(1)} ${tr('с')}  ${o.name}` : ''; this.gap.innerHTML = ''; for (const t of [f(a, '−'), f(z, '+')]) { const d = document.createElement('div'); d.textContent = t; this.gap.append(d); } }
    this.gauge(b); this.map(race, b);
  }
  gauge(b) {
    const c = this.gc, g = c.getContext('2d'), S = c.width, k = S / 200; g.clearRect(0, 0, S, S); g.save(); g.scale(k, k);
    const a0 = Math.PI * 0.75, sw = Math.PI * 1.5, f = clamp(b.rpm / RPM_MAX, 0, 1);
    g.fillStyle = 'rgba(14,15,18,.62)'; g.beginPath(); g.arc(100, 100, 97, 0, 7); g.fill(); g.lineWidth = 15; g.lineCap = 'butt';
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(100, 100, 82, a0, a0 + sw); g.stroke(); g.strokeStyle = 'rgba(230,30,30,.55)'; g.beginPath(); g.arc(100, 100, 82, a0 + sw * 0.9, a0 + sw); g.stroke();
    g.strokeStyle = f > 0.9 ? '#ff2a1c' : '#fff'; g.beginPath(); g.arc(100, 100, 82, a0, a0 + sw * f); g.stroke();
    g.strokeStyle = 'rgba(14,15,18,.9)'; g.lineWidth = 2; for (let i = 1; i < 18; i++) { const a = a0 + sw * i / 17.5; g.beginPath(); g.moveTo(100 + Math.cos(a) * 74, 100 + Math.sin(a) * 74); g.lineTo(100 + Math.cos(a) * 90, 100 + Math.sin(a) * 90); g.stroke(); }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `italic 900 68px ${FONT}`; g.fillText(String(Math.round(b.v * 3.6)), 96, 112); g.font = `600 19px ${FONT}`; g.fillText(tr('км/ч'), 100, 133); g.font = `800 40px ${FONT}`; g.fillText(b.v < 0.5 ? 'N' : String(b.gear + 1), 100, 176);
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(48, 142, 26, 6); g.fillRect(126, 142, 26, 6); g.fillStyle = '#ff2a1c'; g.fillRect(48, 142, 26 * b.brk, 6); g.fillStyle = '#2fe07f'; g.fillRect(126, 142, 26 * b.thr, 6); g.restore();
  }
  map(race, b) {
    const c = this.mc, g = c.getContext('2d'), S = c.width, T = race.T;
    if (!this.base || this.baseT !== T) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < T.n; i++) { x0 = Math.min(x0, -T.x[i]); x1 = Math.max(x1, -T.x[i]); z0 = Math.min(z0, -T.z[i]); z1 = Math.max(z1, -T.z[i]); }
      const s = S * 0.88 / Math.max(x1 - x0, z1 - z0), ox = S * 0.06 - x0 * s, oy = S * 0.94 - z1 * s; this.f = (x, z) => [-x * s + ox, -z * s + oy];
      const o = document.createElement('canvas'); o.width = o.height = S; const q = o.getContext('2d'); q.lineJoin = 'round'; q.beginPath(); for (let i = 0; i <= T.n; i += 3) q.lineTo(...this.f(T.x[i % T.n], T.z[i % T.n])); q.closePath(); q.strokeStyle = 'rgba(12,13,16,.75)'; q.lineWidth = S * 0.052; q.stroke(); q.strokeStyle = '#fff'; q.lineWidth = S * 0.022; q.stroke();
      const [sx, sy] = this.f(T.x[0], T.z[0]); q.fillStyle = '#ff2a1c'; q.fillRect(sx - S * 0.008, sy - S * 0.03, S * 0.016, S * 0.06); this.base = o; this.baseT = T;
    }
    g.clearRect(0, 0, S, S); g.drawImage(this.base, 0, 0);
    for (const o of race.order.slice().reverse()) { const [x, y] = this.f(o.x, o.z), r = S * (o === b ? 0.036 : 0.024); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = LIVERIES[o.id][0]; g.fill(); g.lineWidth = S * (o === b ? 0.012 : 0.006); g.strokeStyle = o === b ? '#ffd21f' : '#111'; g.stroke(); }
  }
  dispose() { this.el.remove(); }
}
