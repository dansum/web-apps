// Обща основа за 3D игрите: сцена, светлина, камера, сенки, прости тела и надписи.
import * as T from 'three';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { tr, onLang } from './i18n.js';
export { T };
export function d3(ctx, { cam = [8, 6, 10], look = [0, 1, 0], fov = 45, sky = ['#8FC7EC', '#EAF5FB'], ground = '#B9A98C', size = 60, fog = [40, 120], near = 0.1, far = 400, shadow = 18, maxDist = 60, indoor = false, exposure = 1 } = {}) {
  let R; try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { const x = new Error('WebGL'); x.code = 'nogl'; throw x; }
  const cv = R.domElement; ctx.stage.append(cv); cv.style.aspectRatio = '16/10'; cv.setAttribute('role', 'img');
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = exposure;
  const scene = new T.Scene(), c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, sky[0]); gr.addColorStop(.62, sky[1]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const bt = new T.CanvasTexture(c); bt.colorSpace = T.SRGBColorSpace; scene.background = bt; if (fog) scene.fog = new T.Fog(sky[1], fog[0], fog[1]);
  const camera = new T.PerspectiveCamera(fov, 1.6, near, far); camera.position.set(...cam);
  const hemi = new T.HemisphereLight('#EAF4FF', indoor ? '#8C8C8C' : '#A08C6E', indoor ? 2.1 : 1.7), sun = new T.DirectionalLight('#FFF3DC', indoor ? 1.7 : 2.6);
  sun.position.set(shadow * .7, shadow * 1.4, shadow * .55); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; const s = sun.shadow.camera; s.left = s.bottom = -shadow; s.right = s.top = shadow; s.near = 1; s.far = shadow * 4;
  scene.add(hemi, sun, sun.target);
  const ctl = new OrbitControls(camera, cv); ctl.target.set(...look); ctl.enableDamping = true; ctl.maxPolarAngle = 1.5; ctl.minDistance = 2; ctl.maxDistance = maxDist; ctl.enablePan = false; ctl.update();
  const k = { T, scene, camera, ctl, R, cv, sun, hemi, labels: [], onFrame: null };
  if (ground) { const m = new T.Mesh(new T.PlaneGeometry(size, size), mat(ground, { rough: 1 })); m.material = m.material.clone(); m.material.map = noiseTex(size / 6); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); k.ground = m; }
  const offL = onLang(() => k.labels.forEach(l => l.redraw()));
  k.label = (t, x, y, z, { scale = 1, bg = 'rgba(10,42,102,.88)', color = '#fff', parent = scene } = {}) => {
    const lc = document.createElement('canvas'), tx = new T.CanvasTexture(lc); tx.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true, fog: false, toneMapped: false })); sp.renderOrder = 10; let txt = t, last = null;
    sp.redraw = () => { const s0 = tr(txt); if (s0 === last) return; last = s0; const q = lc.getContext('2d'); q.font = '700 40px Lato,sans-serif'; const w = Math.ceil(q.measureText(s0).width) + 36; lc.width = w; lc.height = 60; q.font = '700 40px Lato,sans-serif'; q.fillStyle = bg; q.beginPath(); q.roundRect(0, 0, w, 60, 14); q.fill(); q.fillStyle = color; q.textBaseline = 'middle'; q.fillText(s0, 18, 32); tx.dispose(); tx.needsUpdate = true; const f = 0.0095 * scale; sp.scale.set(w * f, 60 * f, 1); };
    sp.setText = v => { txt = v; sp.redraw(); }; sp.redraw(); sp.position.set(x, y, z); parent.add(sp); k.labels.push(sp); return sp;
  };
  // Клик върху предмет (без влачене)
  k.pick = (list, f) => { let p0 = null; cv.addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (!p0 || Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 7) return; const b = cv.getBoundingClientRect(), v = new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), rc = new T.Raycaster(); rc.setFromCamera(v, camera); const hit = rc.intersectObjects(typeof list === 'function' ? list() : list, true)[0]; if (hit) f(hit); }); };
  let W = 0;
  const resize = () => { const w = cv.parentElement ? cv.parentElement.clientWidth : 0; if (!w || w === W) return; W = w; const tall = w < 520; cv.style.aspectRatio = tall ? '1/1' : '16/10'; const hh = Math.round(w / (tall ? 1 : 1.6)); R.setSize(w, hh, false); cv.style.width = '100%'; cv.style.height = 'auto'; camera.aspect = w / hh; camera.fov = tall ? fov * 1.25 : fov; camera.updateProjectionMatrix(); };
  k.render = () => { resize(); ctl.update(); R.render(scene, camera); };
  ctx.loop((dt, t) => { if (k.onFrame) k.onFrame(dt, t); k.render(); });
  document.fonts && document.fonts.ready.then(() => { if (!ctx.dead) k.labels.forEach(l => { const p = l.material.map; if (p) { l.redraw(); } }); });
  ctx.onDispose(() => { offL(); ctl.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); bt.dispose(); R.dispose(); R.forceContextLoss(); cache.clear(); cv.remove(); });
  return k;
}
const cache = new Map();
export function mat(color, { rough = .75, metal = 0, emissive, opacity = 1, flat = false } = {}) {
  const key = [color, rough, metal, emissive, opacity, flat].join(); let m = cache.get(key);
  if (!m) { m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: flat }); if (emissive) { m.emissive = new T.Color(emissive); m.emissiveIntensity = 1.2; } if (opacity < 1) { m.transparent = true; m.opacity = opacity; m.depthWrite = false; } cache.set(key, m); } return m;
}
const M = m => (m && m.isMaterial ? m : mat(m || '#888'));
const put = (geo, m, x, y, z, p) => { const o = new T.Mesh(geo, M(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
export const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => put(new T.BoxGeometry(w, h, d), m, x, y, z, p);
export const cyl = (r1, r2, h, m, x = 0, y = 0, z = 0, p, seg = 20) => put(new T.CylinderGeometry(r1, r2, h, seg), m, x, y, z, p);
export const ball = (r, m, x = 0, y = 0, z = 0, p, seg = 20) => put(new T.SphereGeometry(r, seg, Math.ceil(seg * .7)), m, x, y, z, p);
export const group = (x = 0, y = 0, z = 0, p) => { const g = new T.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
export function noiseTex(rep = 8) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1600; i++) { const v = 200 + Math.random() * 55 | 0; g.fillStyle = `rgba(${v},${v},${v},.6)`; const s = 1 + Math.random() * 3; g.fillRect(Math.random() * 128, Math.random() * 128, s, s); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = T.SRGBColorSpace; return t; }
export function stripeTex(a = '#F2B705', b = '#222') { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b; g.beginPath(); g.moveTo(0, 32); g.lineTo(32, 0); g.lineTo(64, 0); g.lineTo(0, 64); g.fill(); g.beginPath(); g.moveTo(64, 32); g.lineTo(64, 64); g.lineTo(32, 64); g.fill(); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t; }
export const ring = (r0, r1, color, op = .35) => { const m = new T.Mesh(new T.RingGeometry(r0, r1, 64), new T.MeshBasicMaterial({ color, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };
// Прост човек с каска и жилетка, висок около 1,75 m.
export function worker3d(p, vest = '#FA961E') {
  const g = group(0, 0, 0, p), L1 = group(-.1, .85, 0, g), L2 = group(.1, .85, 0, g);
  for (const l of [L1, L2]) { cyl(.075, .06, .8, '#2B3A55', 0, -.4, 0, l, 10); box(.12, .08, .26, '#222', 0, -.81, .05, l); }
  cyl(.19, .16, .6, vest, 0, 1.13, 0, g, 14); cyl(.195, .19, .07, '#F4F7C8', 0, 1.08, 0, g, 14);
  const A1 = group(-.24, 1.38, 0, g), A2 = group(.24, 1.38, 0, g); for (const a of [A1, A2]) { cyl(.055, .05, .56, vest, 0, -.28, 0, a, 10); ball(.055, '#D9A47E', 0, -.6, 0, a, 10); }
  ball(.125, '#D9A47E', 0, 1.57, 0, g, 16); const he = new T.Mesh(new T.SphereGeometry(.15, 18, 9, 0, 7, 0, 1.6), mat('#FFFFFF')); he.position.y = 1.6; he.castShadow = true; g.add(he); cyl(.17, .17, .015, '#FFFFFF', 0, 1.6, .03, g, 18);
  g.walk = t => { const s = Math.sin(t * 7) * .5; L1.rotation.x = s; L2.rotation.x = -s; A1.rotation.x = -s * .8; A2.rotation.x = s * .8; };
  return g;
}
