// Рендер с three.js: сцената се строи от модела на MuJoCo и следва състоянието му.
// Втори рендер дава изображението от камерата на робота (то отива и към езиковия модел).
import * as THREE from '../vendor/three.module.min.js';

THREE.Object3D.DEFAULT_UP.set(0, 0, 1);

function woodTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const h = 512 / 8;
  for (let i = 0; i < 8; i++) {
    let x = 0;
    while (x < 512) {
      const w = 140 + rnd() * 160, l = 62 + rnd() * 10;
      g.fillStyle = `hsl(30, ${32 + rnd() * 10}%, ${l}%)`;
      g.fillRect(x, i * h, w, h);
      g.strokeStyle = 'rgba(70,45,25,0.08)';
      for (let k = 0; k < 6; k++) { g.beginPath(); const y = i * h + rnd() * h; g.moveTo(x, y); g.bezierCurveTo(x + w / 3, y + 4, x + 2 * w / 3, y - 4, x + w, y); g.stroke(); }
      g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(x, i * h, 1.5, h);
      x += w;
    }
    g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(0, i * h, 512, 1.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export class Renderer {
  constructor(mainCanvas, eyeCanvas) {
    this.main = new THREE.WebGLRenderer({ canvas: mainCanvas, antialias: true });
    this.main.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.main.shadowMap.enabled = true; this.main.shadowMap.type = THREE.PCFSoftShadowMap;
    this.eye = new THREE.WebGLRenderer({ canvas: eyeCanvas, antialias: true, preserveDrawingBuffer: true });
    this.eye.setPixelRatio(1); this.eye.setSize(640, 480, false);
    this.eye.shadowMap.enabled = true; this.eye.shadowMap.type = THREE.PCFSoftShadowMap;
    this.eyeCanvas = eyeCanvas;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#DCE3EA');
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#9C8268', 1.4); this.scene.add(hemi);
    const sun = new THREE.DirectionalLight('#FFF6E8', 2.4);
    sun.position.set(1.8, -1.4, 4.5); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 0.5, far: 10 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01;
    this.scene.add(sun); this.scene.add(sun.target);

    this.view = new THREE.PerspectiveCamera(50, 1, 0.02, 40);
    this.view.layers.enable(1);
    this.robotCam = new THREE.PerspectiveCamera(55, 4 / 3, 0.01, 30);
    this.robotCam.matrixAutoUpdate = false;
    this.meshes = [];
    this.marker = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), new THREE.MeshBasicMaterial({ color: '#FA961E', transparent: true, opacity: 0.85 }));
    this.marker.layers.set(1); this.marker.visible = false; this.scene.add(this.marker);
    this._m = new THREE.Matrix4();
  }

  build(sim) {
    for (const o of this.meshes) { this.scene.remove(o.mesh); o.mesh.geometry.dispose(); }
    this.meshes = [];
    const m = sim.m, n = m.ngeom, wood = this.wood || (this.wood = woodTexture());
    const names = i => sim.mj.mj_id2name(m, sim.mj.mjtObj.mjOBJ_GEOM.value, i) || '';
    for (let i = 0; i < n; i++) {
      const type = m.geom_type[i], sz = m.geom_size.subarray(3 * i, 3 * i + 3), c = m.geom_rgba.subarray(4 * i, 4 * i + 4);
      if (c[3] === 0) continue;
      let geo;
      if (type === 0) {
        geo = new THREE.PlaneGeometry(2 * sz[0], 2 * sz[1]);
      } else if (type === 2) geo = new THREE.SphereGeometry(sz[0], 28, 18);
      else if (type === 3) { geo = new THREE.CapsuleGeometry(sz[0], 2 * sz[1], 8, 20); geo.rotateX(Math.PI / 2); }
      else if (type === 4) { geo = new THREE.SphereGeometry(1, 24, 16); geo.scale(sz[0], sz[1], sz[2]); }
      else if (type === 5) { geo = new THREE.CylinderGeometry(sz[0], sz[0], 2 * sz[1], 32); geo.rotateX(Math.PI / 2); }
      else if (type === 6) geo = new THREE.BoxGeometry(2 * sz[0], 2 * sz[1], 2 * sz[2]);
      else continue;
      const name = names(i);
      const color = new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
      let mat;
      if (type === 0) {
        const t = wood.clone(); t.needsUpdate = true; t.repeat.set(sz[0] * 2 / 1.6, sz[1] * 2 / 1.6);
        mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, metalness: 0 });
      } else {
        const metal = /can|pedestal|mast|caster/.test(name) ? 0.6 : 0;
        mat = new THREE.MeshStandardMaterial({ color, roughness: /tire|pad/.test(name) ? 0.95 : metal ? 0.35 : 0.6, metalness: metal, transparent: c[3] < 1, opacity: c[3] });
      }
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = type !== 0; mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      this.scene.add(mesh);
      this.meshes.push({ i, mesh });
    }
    this.camIds = new Map();
    for (let k = 0; k < m.ncam; k++) this.camIds.set(sim.mj.mj_id2name(m, sim.mj.mjtObj.mjOBJ_CAMERA.value, k), k);
    this.sim = sim;
    this.sync();
  }
  sync() {
    const d = this.sim.d, P = d.geom_xpos, R = d.geom_xmat;
    for (const { i, mesh } of this.meshes) {
      mesh.matrix.set(R[9 * i], R[9 * i + 1], R[9 * i + 2], P[3 * i], R[9 * i + 3], R[9 * i + 4], R[9 * i + 5], P[3 * i + 1], R[9 * i + 6], R[9 * i + 7], R[9 * i + 8], P[3 * i + 2], 0, 0, 0, 1);
      mesh.matrixWorldNeedsUpdate = true;
    }
  }
  resize(w, h) { this.main.setSize(w, h, false); this.view.aspect = w / Math.max(1, h); this.view.updateProjectionMatrix(); }
  renderMain() { this.main.render(this.scene, this.view); }

  // Поставя камерата на робота там, където е камерата в MuJoCo
  placeRobotCam(name) {
    const k = this.camIds.get(name); if (k == null) return false;
    const d = this.sim.d, p = d.cam_xpos, R = d.cam_xmat, cam = this.robotCam;
    cam.matrix.set(R[9 * k], R[9 * k + 1], R[9 * k + 2], p[3 * k], R[9 * k + 3], R[9 * k + 4], R[9 * k + 5], p[3 * k + 1], R[9 * k + 6], R[9 * k + 7], R[9 * k + 8], p[3 * k + 2], 0, 0, 0, 1);
    cam.matrixWorldNeedsUpdate = true;
    cam.fov = this.sim.m.cam_fovy[k]; cam.updateProjectionMatrix();
    return true;
  }
  renderEye(name) { if (this.placeRobotCam(name)) this.eye.render(this.scene, this.robotCam); }
  // Снимки за езиковия модел: JPEG 640×480 от всяка камера
  async capture(names) {
    const out = [];
    for (const n of names) {
      this.renderEye(n);
      out.push(await new Promise(res => this.eyeCanvas.toBlob(b => res(b), 'image/jpeg', 0.85)));
    }
    return out;
  }
  // Изглед от камерата на робота в основния прозорец
  renderMainFromRobot(name) {
    if (!this.placeRobotCam(name)) return;
    const c = this.main.domElement, a = c.width / c.height;
    this.robotCam.aspect = a; this.robotCam.updateProjectionMatrix();
    this.main.render(this.scene, this.robotCam);
    this.robotCam.aspect = 4 / 3; this.robotCam.updateProjectionMatrix();
  }
  showMarker(p) { if (!p) { this.marker.visible = false; return; } this.marker.visible = true; this.marker.position.set(p[0], p[1], p[2]); this.marker.updateMatrix(); }

  // Изминат път: червена линия на слой 1 (вижда се само в изгледа за хората, не в камерите на робота)
  trail(id) {
    this.trails = this.trails || new Map();
    let t = this.trails.get(id);
    if (!t) {
      const MAX = 40000, geo = new THREE.BufferGeometry();
      const pos = new Float32Array(MAX * 3);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
      geo.setDrawRange(0, 0);
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#E0261B' }));
      line.layers.set(1); line.frustumCulled = false; line.visible = !!this.trailsOn;
      this.scene.add(line);
      t = { line, geo, pos, n: 0, max: MAX, len: 0, last: null };
      this.trails.set(id, t);
    }
    return t;
  }
  // Добавя точка, ако роботът се е преместил поне с min метра. Връща изминатото разстояние.
  pushTrail(id, p, min = 0.004) {
    const t = this.trail(id);
    if (t.last) {
      const d = Math.hypot(p[0] - t.last[0], p[1] - t.last[1], p[2] - t.last[2]);
      if (d < min) return t.len;
      t.len += d;
    }
    if (t.n >= t.max) {                       // пълно: махаме по-старата половина
      t.pos.copyWithin(0, (t.max / 2) * 3); t.n = t.max / 2;
    }
    t.pos.set(p, t.n * 3); t.n++; t.last = [p[0], p[1], p[2]];
    t.geo.attributes.position.needsUpdate = true;
    t.geo.setDrawRange(0, t.n);
    return t.len;
  }
  clearTrails() {
    if (!this.trails) return;
    for (const t of this.trails.values()) { t.n = 0; t.len = 0; t.last = null; t.geo.setDrawRange(0, 0); }
  }
  showTrails(on) {
    this.trailsOn = on;
    if (this.trails) for (const t of this.trails.values()) t.line.visible = on;
  }
  trailLength(id) { return this.trails && this.trails.get(id) ? this.trails.get(id).len : 0; }
}

// Въртене, приближаване и местене на изгледа с мишка или пръсти (z е нагоре)
export class Orbit {
  constructor(cam, el) {
    this.cam = cam; this.el = el;
    this.target = new THREE.Vector3(-0.3, 0.2, 0.2); this.az = -1.2; this.el_ = 0.75; this.dist = 5.2;
    this.ptr = new Map();
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); this.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button, sh: e.shiftKey }); this.user = true; });
    el.addEventListener('pointerup', e => this.ptr.delete(e.pointerId));
    el.addEventListener('pointercancel', e => this.ptr.delete(e.pointerId));
    el.addEventListener('pointermove', e => this.move(e));
    el.addEventListener('wheel', e => { e.preventDefault(); this.dist = Math.min(14, Math.max(0.4, this.dist * Math.exp(e.deltaY * 0.0012))); this.user = true; }, { passive: false });
    el.addEventListener('contextmenu', e => e.preventDefault());
    this.apply();
  }
  move(e) {
    const p = this.ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (this.ptr.size === 1) {
      if (p.b === 2 || p.sh) this.pan(dx, dy);
      else { this.az -= dx * 0.006; this.el_ = Math.min(1.5, Math.max(0.05, this.el_ + dy * 0.005)); }
    } else if (this.ptr.size === 2) {
      const [a, b] = [...this.ptr.entries()].map(([id, v]) => id === e.pointerId ? { x: e.clientX, y: e.clientY } : v);
      const [a0, b0] = [...this.ptr.values()];
      const d1 = Math.hypot(a.x - b.x, a.y - b.y), d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y);
      if (d0 > 0) this.dist = Math.min(14, Math.max(0.4, this.dist * d0 / d1));
      this.pan(dx / 2, dy / 2);
    }
    p.x = e.clientX; p.y = e.clientY;
  }
  pan(dx, dy) {
    // дясно на екрана r = (−sin az, cos az); напред f = (−cos az, −sin az)
    const k = this.dist * 0.0016, c = Math.cos(this.az), s = Math.sin(this.az);
    this.target.x += (dx * s - dy * c) * k;
    this.target.y += (-dx * c - dy * s) * k;
  }
  follow(p, k = 0.08) { this.target.x += (p.x - this.target.x) * k; this.target.y += (p.y - this.target.y) * k; this.target.z += ((p.z ?? 0.1) - this.target.z) * k; }
  apply() {
    const ce = Math.cos(this.el_);
    this.cam.position.set(this.target.x + this.dist * ce * Math.cos(this.az), this.target.y + this.dist * ce * Math.sin(this.az), this.target.z + this.dist * Math.sin(this.el_));
    this.cam.lookAt(this.target);
  }
}
