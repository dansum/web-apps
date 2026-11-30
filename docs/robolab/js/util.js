// Малки помощни функции. Small helpers.
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const deg = r => r * 180 / Math.PI;
export const rad = d => d * Math.PI / 180;
export const wrapPi = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };

// Детерминиран генератор на случайни числа (mulberry32) с нормално разпределение.
export class Rng {
  constructor(seed) { this.a = seed >>> 0; this.spare = null; }
  next() {
    let t = (this.a = (this.a + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  normal() {
    if (this.spare != null) { const s = this.spare; this.spare = null; return s; }
    let u = 0, v = 0;
    while (u === 0) u = this.next();
    v = this.next();
    const r = Math.sqrt(-2 * Math.log(u));
    this.spare = r * Math.sin(2 * Math.PI * v);
    return r * Math.cos(2 * Math.PI * v);
  }
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export const store = {
  get(k, d) { try { const v = localStorage.getItem('robolab.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('robolab.' + k, JSON.stringify(v)); } catch (e) { /* няма място или е забранено */ } },
  del(k) { try { localStorage.removeItem('robolab.' + k); } catch (e) { /* */ } }
};
