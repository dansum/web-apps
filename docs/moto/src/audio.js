// Звук, синтезиран на място: двигател (4 цилиндъра), вятър, гуми, удари, сигнали на светофара.
import { clamp, damp } from './util.js';

class Engine {
  constructor(A, pan) {
    const c = A.ctx; this.A = A; this.out = c.createGain(); this.out.gain.value = 0; this.pan = c.createStereoPanner(); this.pan.pan.value = pan;
    const sh = c.createWaveShaper(), cv = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; cv[i] = Math.tanh(x * 2.6 + 0.25 * x * x); } sh.curve = cv;
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 0.8; this.res = c.createBiquadFilter(); this.res.type = 'peaking'; this.res.Q.value = 1.1; this.res.gain.value = 9;
    // хармоници: запалване + половин порядък за характерното ръмжене
    const re = new Float32Array(20), im = new Float32Array([0, 0.34, 1, 0.3, 0.72, 0.16, 0.42, 0.13, 0.36, 0.08, 0.2, 0.06, 0.16, 0.04, 0.1, 0.03, 0.08, 0.02, 0.05, 0.02]);
    const w = c.createPeriodicWave(re, im); this.o = [1, 1.004, 0.4985].map((k, i) => { const o = c.createOscillator(), g = c.createGain(); o.setPeriodicWave(w); g.gain.value = [0.34, 0.26, 0.2][i]; o.connect(g).connect(sh); o.start(); return [o, k]; });
    sh.connect(this.lp).connect(this.res).connect(this.out);
    const nz = (type, f, q) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = A.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(this.pan); s.start(0, Math.random()); return [g, b, s]; };
    this.wind = nz('bandpass', 700, 0.5); this.tyre = nz('bandpass', 1150, 5); this.dirt = nz('lowpass', 420, 0.7); this.out.connect(this.pan).connect(A.master);
  }
  set(rpm, thr, vol, o = {}) {
    const t = this.A.ctx.currentTime, f = Math.max(20, rpm / 60) * (o.dop || 1); for (const [q, k] of this.o) q.frequency.setTargetAtTime(f * k, t, 0.018);
    this.lp.frequency.setTargetAtTime(500 + rpm * 0.16 + thr * 3600, t, 0.03); this.res.frequency.setTargetAtTime(380 + rpm * 0.055, t, 0.04);
    this.out.gain.setTargetAtTime(vol * (0.24 + thr * 0.42) * (0.55 + rpm / 32000), t, 0.03);
    const v = o.v || 0; this.wind[0].gain.setTargetAtTime(clamp(v / 95, 0, 1) ** 2 * 0.42 * (o.ambient || 0), t, 0.1); this.wind[1].frequency.setTargetAtTime(350 + v * 14, t, 0.1);
    this.tyre[0].gain.setTargetAtTime((o.skid || 0) * 0.3, t, 0.04); this.dirt[0].gain.setTargetAtTime((o.dirt || 0) * 0.9, t, 0.05); if (o.pan != null) this.pan.pan.setTargetAtTime(o.pan, t, 0.05);
  }
}

export class Sound {
  constructor() { this.on = true; this.ctx = null; this.vol = 0.7; }
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { this.ctx = new C(); } catch { return; }
    const c = this.ctx, n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const comp = c.createDynamicsCompressor(); this.master = c.createGain(); this.master.gain.value = 0; this.master.connect(comp).connect(c.destination);
    this.p = [new Engine(this, 0), new Engine(this, 0)]; this.riv = [new Engine(this, 0), new Engine(this, 0)]; c.resume?.();
  }
  beep(f, len = 0.18, v = 0.25) { if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(this.master); o.start(t); o.stop(t + len); }
  thump(v = 1) { if (!this.ctx) return; const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.noise; f.type = 'lowpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(90, t + 0.4); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + 0.7); }
  update(race, playing) {
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(this.on && playing ? this.vol : 0, this.ctx.currentTime, 0.08);
    if (!playing) return;
    const H = race.bikes.filter(b => b.human);
    this.p.forEach((e, i) => { const b = H[i]; if (!b) return e.set(1000, 0, 0); const dirt = b.surf === 'grass' || b.surf === 'gravel' ? clamp(b.v / 25, 0, 1) : b.surf === 'kerb' ? 0.5 * clamp(b.v / 20, 0, 1) : 0; e.set(b.rpm, b.shift > 0 ? 0 : b.thr, H.length > 1 ? 0.42 : 0.55, { v: b.v, ambient: H.length > 1 ? 0.6 : 1, skid: b.v > 4 ? b.skid : 0, dirt, pan: H.length > 1 ? (i ? 0.55 : -0.55) : 0 }); if (b.hit > 0.55 && !(b._th > 0)) { this.thump(b.hit); b._th = 0.6; } b._th = Math.max(0, (b._th || 0) - 1 / 60); });
    // двата най-близки съперника, с доплер
    const L = []; for (const b of race.bikes) { if (b.human) continue; let m = 1e9, w = null; for (const h of H) { const d = Math.hypot(b.x - h.x, b.z - h.z); if (d < m) { m = d; w = h; } } L.push([m, b, w]); } L.sort((a, b) => a[0] - b[0]);
    this.riv.forEach((e, i) => { const q = L[i]; if (!q || q[0] > 130) return e.set(5000, 0, 0); const [d, b, h] = q, dx = b.x - h.x, dz = b.z - h.z, r = Math.max(d, 1), vr = ((Math.sin(b.h) * b.v - Math.sin(h.h) * h.v) * dx + (Math.cos(b.h) * b.v - Math.cos(h.h) * h.v) * dz) / r; e.set(b.rpm, b.thr, 0.5 / (1 + d * 0.11), { dop: clamp(340 / (340 + vr), 0.8, 1.25), pan: clamp(-(dx * Math.cos(h.h) - dz * Math.sin(h.h)) / 12, -0.9, 0.9) }); });
  }
}
