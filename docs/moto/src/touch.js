// Телефон: копчета на екрана и волан с накланяне (жироскоп).
import { tr } from './lang.js';
import { clamp } from './util.js';

export const isTouch = () => navigator.maxTouchPoints > 0 && matchMedia('(any-pointer: coarse)').matches;
export const TILT_RANGE = { low: 38, mid: 27, high: 18 };      // градуси за пълен наклон

// Завъртане на телефона като волан, в радиани (+ = надясно). Смята се от посоката „нагоре“ в координатите
// на екрана, затова не зависи от това колко е изправен телефонът.
export function rollFrom(beta, gamma, angle) {
  const R = Math.PI / 180, b = beta * R, g = gamma * R, a = angle * R;
  const x = -Math.cos(b) * Math.sin(g), y = Math.sin(b), z = Math.cos(b) * Math.cos(g);
  const right = x * Math.cos(a) - y * Math.sin(a), up = x * Math.sin(a) + y * Math.cos(a);
  return Math.atan2(-right, Math.hypot(up, z));
}

export class Tilt {
  constructor() {
    this.roll = 0; this.live = false; this.on = false;
    this.h = e => { if (e.beta == null || e.gamma == null) return; const a = screen.orientation?.angle ?? window.orientation ?? 0; this.roll = rollFrom(e.beta, e.gamma, a); this.live = true; };
  }
  // Извиква се при докосване: iOS дава достъп само тогава. Връща дали жироскопът наистина подава данни.
  async enable() {
    if (this.live) return true;
    const D = window.DeviceOrientationEvent; if (!D) return false;
    try { if (D.requestPermission && await D.requestPermission() !== 'granted') return false; } catch { return false; }
    if (!this.on) { addEventListener('deviceorientation', this.h); this.on = true; }
    for (let i = 0; i < 15 && !this.live; i++) await new Promise(r => setTimeout(r, 100));
    return this.live;
  }
  steer(level) { const r = this.roll * 180 / Math.PI, d = 1.5, m = TILT_RANGE[level] || 27; return Math.abs(r) < d ? 0 : clamp(-(r - Math.sign(r) * d) / (m - d), -1, 1); }
}

const ICON = { left: 'M15 4 6 12l9 8z', right: 'M9 4l9 8-9 8z', gas: 'M12 6l8 10H4z', brake: 'M4 8h16l-8 10z', view: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3 3 0 100 6 3 3 0 000-6z', pause: 'M7 5h4v14H7zM13 5h4v14h-4z' };
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${ICON[n]}"/></svg>`;
// Копчетата живеят в уредите на съответния играч, така че и на разделен екран всеки натиска в своята половина.
export class TouchPad {
  constructor(hud, player, kind, autogas, onTap) {
    this.s = new Set(); this.kind = kind; const e = this.el = document.createElement('div'), tilt = kind === 'tilt', b = (k, l, t) => `<button type="button" tabindex="-1" data-t="${k}" aria-label="${tr(l)}">${t}</button>`;
    e.className = `touch ${kind}`;
    e.innerHTML = `<div class="tl">${tilt ? b('brake', 'Спирачка', svg('brake')) : b('left', 'Наляво', svg('left')) + b('right', 'Надясно', svg('right'))}</div><div class="tr">${tilt ? '' : b('brake', 'Спирачка', svg('brake'))}${autogas ? '' : b('gas', 'Газ', svg('gas'))}</div><div class="tt">${b('view', 'Смени камерата', svg('view'))}${b('pause', 'Пауза', svg('pause'))}</div>`;
    hud.el.append(e); hud.el.classList.add('has-touch');
    const P = new Map(), at = ev => document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-t]'), sync = () => { this.s = new Set([...P.values()].filter(Boolean).map(q => q.dataset.t)); e.querySelectorAll('[data-t]').forEach(q => q.classList.toggle('on', this.s.has(q.dataset.t))); };
    const own = q => q && e.contains(q) ? q : null;
    e.addEventListener('pointerdown', ev => { const q = own(at(ev)); if (!q) return; ev.preventDefault(); const t = q.dataset.t; if (t === 'view' || t === 'pause') return onTap(t, player); try { q.releasePointerCapture(ev.pointerId); } catch { /* няма захващане */ } P.set(ev.pointerId, q); sync(); });
    // палецът може да се плъзне от едно копче на друго, без да се вдига
    this.mv = ev => { if (!P.has(ev.pointerId)) return; const q = own(at(ev)); if (q !== P.get(ev.pointerId) && !(q && /view|pause/.test(q.dataset.t))) { P.set(ev.pointerId, q); sync(); } };
    this.up = ev => { if (P.delete(ev.pointerId)) sync(); };
    addEventListener('pointermove', this.mv); addEventListener('pointerup', this.up); addEventListener('pointercancel', this.up); this.reset = () => { P.clear(); sync(); };
  }
  has(k) { return this.s.has(k); }
  dispose() { removeEventListener('pointermove', this.mv); removeEventListener('pointerup', this.up); removeEventListener('pointercancel', this.up); this.el.remove(); }
}
