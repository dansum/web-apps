// Клавиатура и джойпади (Gamepad API). Всеки играч може да има собствено устройство.
import { clamp } from './util.js';
import { Tilt } from './touch.js';

const KB = {
  wasd:   { l: ['KeyA'], r: ['KeyD'], t: ['KeyW'], b: ['KeyS', 'Space'], view: ['KeyC'], back: ['KeyQ'] },
  arrows: { l: ['ArrowLeft'], r: ['ArrowRight'], t: ['ArrowUp'], b: ['ArrowDown'], view: ['Slash', 'Enter'], back: ['ShiftRight', 'Period'] },
};
export class Input {
  constructor() {
    this.keys = new Set(); this.hits = []; this.st = [0, 0]; this.last = []; this.blocked = false; this.tilt = new Tilt(); this.touch = []; this.autogas = false; this.sens = 'mid';
    addEventListener('keydown', e => {
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (/^(Arrow|Space|Slash)/.test(e.code) || (e.code === 'Enter')) e.preventDefault();
      if (!e.repeat || e.code.startsWith('Arrow')) this.hits.push({ code: e.code, repeat: e.repeat }); this.keys.add(e.code);
    });
    addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.keys.clear());
  }
  pads() { try { return Array.from(navigator.getGamepads?.() || []).filter(p => p && p.connected && (p.axes.length >= 2 || p.buttons.length >= 6)); } catch { this.blocked = true; return []; } }
  readPad(p) {
    const bt = i => { const q = p.buttons[i]; return q ? q.value > 0 ? q.value : q.pressed ? 1 : 0 : 0; }, std = p.mapping === 'standard';
    let x = p.axes[0] || 0; const dz = 0.1; x = Math.abs(x) < dz ? 0 : Math.sign(x) * Math.pow((Math.abs(x) - dz) / (1 - dz), 1.35);
    if (std) { if (bt(14)) x = -1; if (bt(15)) x = 1; }
    let t = Math.max(std ? bt(7) : bt(5), bt(0)), b = Math.max(std ? bt(6) : bt(4), bt(1), bt(2));
    if (!std && p.axes.length >= 6) { // много нестандартни джойпади дават спусъците като оси −1…1; ползваме ги чак след първо движение
      const m = (this.trig ||= {})[p.index] ||= {}; for (const [i, k] of [[5, 't'], [2, 'b']]) { const a = p.axes[i]; if (Math.abs(a) > 0.05 && a !== 1) m[i] = 1; if (m[i]) { const v = clamp((a + 1) / 2, 0, 1); k === 't' ? t = Math.max(t, v > 0.06 ? v : 0) : b = Math.max(b, v > 0.06 ? v : 0); } }
    }
    return { steer: -x, throttle: t, brake: b, back: bt(std ? 4 : 6) > 0.5 };
  }
  // dev: auto | wasd | arrows | pad0 | pad1 …
  sources(i, dev, two) {
    const P = this.pads();
    if (dev === 'touch' || dev === 'tilt') return { kb: [], pads: [] };
    if (dev === 'auto') { if (!two) return { kb: ['wasd', 'arrows'], pads: P }; return { kb: [i ? 'arrows' : 'wasd'], pads: P[i] ? [P[i]] : [] }; }
    if (dev.startsWith('pad')) { const p = P[+dev.slice(3)]; return { kb: [], pads: p ? [p] : [] }; }
    return { kb: [dev], pads: [] };
  }
  drive(i, dev, two, dt, out) {
    const S = this.sources(i, dev, two), on = l => l.some(c => this.keys.has(c)); let kx = 0, t = 0, b = 0, back = false, px = 0;
    for (const k of S.kb) { const m = KB[k]; kx += (on(m.l) ? 1 : 0) - (on(m.r) ? 1 : 0); t = Math.max(t, on(m.t) ? 1 : 0); b = Math.max(b, on(m.b) ? 1 : 0); back ||= on(m.back); }
    const tp = this.touch[i]; if (tp) { kx += (tp.has('left') ? 1 : 0) - (tp.has('right') ? 1 : 0); b = Math.max(b, tp.has('brake') ? 1 : 0); t = Math.max(t, this.autogas ? (b ? 0 : 1) : tp.has('gas') ? 1 : 0); if (tp.kind === 'tilt') px = this.tilt.steer(this.sens); }
    kx = clamp(kx, -1, 1); const rate = kx === 0 ? 5.5 : Math.sign(kx) !== Math.sign(this.st[i]) ? 7 : 2.9, d = kx - this.st[i]; this.st[i] += clamp(d, -rate * dt, rate * dt); if (kx === 0 && Math.abs(this.st[i]) < 0.02) this.st[i] = 0;
    for (const p of S.pads) { const r = this.readPad(p); if (Math.abs(r.steer) > Math.abs(px)) px = r.steer; t = Math.max(t, r.throttle); b = Math.max(b, r.brake); back ||= r.back; }
    out.steer = Math.abs(px) > Math.abs(this.st[i]) ? px : this.st[i]; const D = this.dig ||= []; D[i] = kx ? true : Math.abs(px) > 0.05 ? false : D[i] ?? !(S.pads.length || tp?.kind === 'tilt'); out.digital = D[i]; /* последно: клавиши или плавно */ out.throttle = b > 0.2 && t === 1 && !S.pads.length ? 0 : t; out.brake = b; return back;
  }
  rumble(i, dev, two, strong, weak, ms) { for (const p of this.sources(i, dev, two).pads) { try { p.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(strong, 0, 1), weakMagnitude: clamp(weak, 0, 1) })?.catch?.(() => {}); } catch { /* без вибрация */ } } }
  // Събития за менюта: списък от { a: up|down|left|right|ok|back|pause|view, player }
  events(devs, two) {
    const out = [];
    for (const { code, repeat } of this.hits) {
      const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', Enter: 'ok', Space: 'ok', Escape: 'pause', KeyP: 'pause' }[code]; if (m) out.push({ a: m, kb: true, code });
      if (!repeat) for (let i = 0; i < (two ? 2 : 1); i++) for (const k of this.sources(i, devs[i], two).kb) if (KB[k].view.includes(code) && !(code === 'Enter' && !two)) out.push({ a: 'view', player: i });
      if (code === 'KeyM' && !repeat) out.push({ a: 'mute' }); if (code === 'KeyF' && !repeat) out.push({ a: 'full' });
    }
    this.hits.length = 0;
    for (const p of this.pads()) {
      const l = this.last[p.index] ||= {}, b = i => !!p.buttons[i]?.pressed, now = { up: b(12) || p.axes[1] < -0.6, down: b(13) || p.axes[1] > 0.6, left: b(14) || p.axes[0] < -0.6, right: b(15) || p.axes[0] > 0.6, ok: b(0), back: b(1), pause: b(9), view: b(3) };
      for (const k in now) { if (now[k] && !l[k]) { let player = 0; for (let i = 0; i < (two ? 2 : 1); i++) if (this.sources(i, devs[i], two).pads.some(q => q.index === p.index)) player = i; out.push({ a: k, pad: p.index, player }); } l[k] = now[k]; }
    }
    return out;
  }
}
