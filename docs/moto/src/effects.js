// Следи от гуми, пушек, прах, искри и линията за помощ.
import * as THREE from 'three';
import { heightAt } from './tracks.js';
import { clamp } from './util.js';
import { plan } from './physics.js';
import { softDot } from './textures.js';

export class Effects {
  constructor(world) {
    this.w = world; const N = this.N = 2600;
    const g = this.sg = new THREE.BufferGeometry(); this.sp = new Float32Array(N * 12); this.sa = new Float32Array(N * 4);
    g.setAttribute('position', new THREE.BufferAttribute(this.sp, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aA', new THREE.BufferAttribute(this.sa, 1).setUsage(THREE.DynamicDrawUsage));
    const idx = []; for (let i = 0; i < N; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); g.setIndex(idx);
    this.skids = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute float aA; varying float a; void main(){a=aA; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float a; void main(){ gl_FragColor=vec4(.012,.012,.013,a); }' }));
    this.skids.frustumCulled = false; this.skids.renderOrder = 1; world.scene.add(this.skids); this.si = 0; this.prev = new Map();
    const M = this.M = 700; this.p = []; for (let i = 0; i < M; i++) this.p.push({ l: 0 }); this.pi = 0;
    const q = this.pg = new THREE.BufferGeometry(); this.pp = new Float32Array(M * 3); this.pc = new Float32Array(M * 4); this.ps = new Float32Array(M);
    q.setAttribute('position', new THREE.BufferAttribute(this.pp, 3).setUsage(THREE.DynamicDrawUsage)); q.setAttribute('aC', new THREE.BufferAttribute(this.pc, 4).setUsage(THREE.DynamicDrawUsage)); q.setAttribute('aS', new THREE.BufferAttribute(this.ps, 1).setUsage(THREE.DynamicDrawUsage));
    this.pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: softDot() }, h: { value: 800 } }, vertexShader: 'attribute vec4 aC; attribute float aS; varying vec4 c; uniform float h; void main(){ c=aC; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(400.,aS*h*projectionMatrix[1][1]*.5/max(.3,-m.z)); }', fragmentShader: 'varying vec4 c; uniform sampler2D t; void main(){ gl_FragColor=vec4(c.rgb,c.a*texture2D(t,gl_PointCoord).a); }' });
    this.pts = new THREE.Points(q, this.pm); this.pts.frustumCulled = false; this.pts.renderOrder = 3; world.scene.add(this.pts);
    this.lum = { cherno: 0.8, rila: 0.5, desert: 0.35 }[world.id];
    this.guide(world.T);
  }
  guide(T) {
    const P = [], C = [], U = [], idx = [];
    for (let k = 0; k <= T.n; k++) {
      const i = k % T.n;
      for (const o of [-0.42, 0.42]) { const d = T.line[i] + o; P.push(T.x[i] + T.tz[i] * d, heightAt(T, i * T.ds, d) + 0.035, T.z[i] - T.tx[i] * d); C.push(0, 1, 0); U.push(o, k * T.ds); }
      if (k) { const v = k * 2; idx.push(v - 2, v - 1, v, v - 1, v + 1, v); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(idx);
    this.line = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { k: { value: this.w.M.night ? 0.75 : 1 } },
      vertexShader: 'varying vec3 c; varying vec2 u; varying float z; void main(){ c=color; u=uv; vec4 m=modelViewMatrix*vec4(position,1.); z=-m.z; gl_Position=projectionMatrix*m; }',
      fragmentShader: 'varying vec3 c; varying vec2 u; varying float z; uniform float k; void main(){ float q=mod(u.y+abs(u.x)*1.6,5.); float a=smoothstep(0.,.12,q)*(1.-smoothstep(1.5,1.62,q)); a*=smoothstep(3.,9.,z)*(1.-smoothstep(90.,170.,z)); gl_FragColor=vec4(c*k,a*.62); }' }));
    this.line.renderOrder = 2; this.line.frustumCulled = false; this.w.scene.add(this.line);
  }
  // Оцветява линията пред даден мотор според скоростта му; вика се преди всеки изглед, защото двамата играчи имат различни скорости
  aim(b) {
    const T = this.w.T, m = Math.min(T.n - 8, Math.ceil(185 / T.ds)), o = plan(T, b.s, b.v, this.plan ||= new Float32Array(m), m), C = this.line.geometry.attributes.color, i0 = Math.floor(b.s / T.ds);
    const [R, Y, G] = this.cols ||= ['#ff2a1a', '#ffc400', '#25e07a'].map(q => new THREE.Color(q)), c = this.col ||= new THREE.Color();
    for (let j = -4; j < m - 2; j++) {
      let a = 0; for (let q = -2; q <= 2; q++) a += o[clamp(j + q, 0, m - 1)] / 5; // леко изглаждане, за да не трепти
      c.copy(Y).lerp(a < 0 ? R : G, clamp(Math.abs(a) * 1.7, 0, 1)); const i = ((i0 + j) % T.n + T.n) % T.n;
      for (const v of i ? [i] : [0, T.n]) { C.setXYZ(v * 2, c.r, c.g, c.b); C.setXYZ(v * 2 + 1, c.r, c.g, c.b); }
    }
    C.needsUpdate = true;
  }
  emit(x, y, z, vx, vy, vz, s, gs, l, r, g, b, a, grav = 0) { const p = this.p[this.pi = (this.pi + 1) % this.M]; Object.assign(p, { x, y, z, vx, vy, vz, s, gs, l, L: l, r, g, b, a, grav }); }
  update(dt, bikes) {
    const T = this.w.T, k = this.lum;
    for (const b of bikes) {
      const c = Math.cos(b.h + b.slip), s = Math.sin(b.h + b.slip), rx = b.x - s * 0.7, rz = b.z - c * 0.7, on = b.surf === 'road' || b.surf === 'runoff' || b.surf === 'kerb';
      const A = on && b.v > 4 ? clamp(b.skid * 0.85, 0, 0.8) : 0, w = b.state === 'crash' ? 0.35 : 0.075, pr = this.prev.get(b);
      if (A > 0.06) {
        const y = b.y + 0.022, cur = [rx + c * w, y, rz - s * w, rx - c * w, y, rz + s * w, A];
        if (pr) { if (Math.hypot(pr[0] - cur[0], pr[2] - cur[2]) > 0.35) { const i = this.si = (this.si + 1) % this.N; this.sp.set([pr[0], pr[1], pr[2], pr[3], pr[4], pr[5], cur[0], y, cur[2], cur[3], y, cur[5]], i * 12); this.sa.set([pr[6], pr[6], A, A], i * 4); this.dirty = true; this.prev.set(b, cur); } } else this.prev.set(b, cur);
        if (A > 0.3 && Math.random() < A * dt * 60) this.emit(rx, b.y + 0.12, rz, s * b.v * 0.15 + (Math.random() - 0.5), 0.5, c * b.v * 0.15 + (Math.random() - 0.5), 0.5, 3.2, 0.8 + Math.random() * 0.5, 0.75 * k, 0.76 * k, 0.78 * k, 0.05 + A * 0.12);
      } else if (pr) this.prev.delete(b);
      if (!on && b.v > 7 && Math.random() < dt * 60) { const gr = b.surf === 'gravel' || this.w.id === 'desert'; this.emit(rx, b.y + 0.15, rz, s * b.v * 0.25 + (Math.random() - 0.5) * 3, 1 + Math.random() * 1.6, c * b.v * 0.25 + (Math.random() - 0.5) * 3, 0.4, 2.6, 0.9, ...(gr ? [0.52 * k, 0.43 * k, 0.32 * k] : [0.27 * k, 0.25 * k, 0.15 * k]), 0.34); }
      if (b.state === 'crash' && on && b.v > 6) for (let i = 0; i < 3; i++) if (Math.random() < dt * 60) this.emit(b.x, b.y + 0.12, b.z, s * b.v * 0.7 + (Math.random() - 0.5) * 6, 1 + Math.random() * 3.4, c * b.v * 0.7 + (Math.random() - 0.5) * 6, 0.075, 0, 0.35 + Math.random() * 0.4, 6, 3.0, 0.8, 1, 9);
      if (Math.abs(b.lean) > 0.93 && b.v > 25 && b.state === 'ride' && on && Math.random() < dt * 9) { const q = Math.sign(b.lean) * 0.75; this.emit(b.x + c * q, b.y + 0.06, b.z - s * q, s * b.v * 0.6, 0.8, c * b.v * 0.6, 0.05, 0, 0.25, 5, 2.4, 0.6, 1, 9); }
    }
    for (let i = 0; i < this.M; i++) {
      const p = this.p[i]; if (p.l <= 0) { this.ps[i] = 0; this.pc[i * 4 + 3] = 0; continue; }
      p.l -= dt; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const dr = Math.exp(-1.6 * dt); if (!p.grav) { p.vx *= dr; p.vz *= dr; p.vy *= dr; } p.s += p.gs * dt;
      this.pp.set([p.x, p.y, p.z], i * 3); const f = clamp(p.l / p.L, 0, 1); this.pc.set([p.r, p.g, p.b, p.a * (p.grav ? 1 : f)], i * 4); this.ps[i] = p.s;
    }
    for (const n of ['position', 'aC', 'aS']) this.pg.attributes[n].needsUpdate = true;
    if (this.dirty) { this.sg.attributes.position.needsUpdate = this.sg.attributes.aA.needsUpdate = true; this.dirty = false; }
  }
  dispose() { for (const m of [this.skids, this.pts, this.line]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
}
