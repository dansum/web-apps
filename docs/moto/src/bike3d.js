// Мотор и пилот: готови модели (assets/CREDITS.md), пребоядисани за всеки отбор; пилотът се навежда с обратна кинематика.
import { tr } from './lang.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, damp, lerp, smooth, TAU } from './util.js';
import { canvas, obrLogo, tex } from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// боята се налага отстрани: лявата половина на платното е лявата страна
const paintUV = (p, side) => { const f = clamp((p.z + 1.05) / 2.1, 0, 1); return [side > 0 ? (1 - f) * 0.5 : 0.5 + f * 0.5, clamp(p.y / 1.25, 0, 1)]; };

export const LIVERIES = [
  ['#c4101a', '#f5f5f3', '#101114'], ['#0f3fa6', '#f2c500', '#0b0f1c'], ['#ef5a10', '#14161a', '#f4f4f4'], ['#0a7d52', '#f0f0ec', '#0b1712'],
  ['#f3f3f1', '#d11a3a', '#17181c'], ['#15171b', '#38c8e8', '#dfe3e6'], ['#f2bd00', '#121316', '#fff'], ['#6b1fb0', '#f5f5f5', '#130a1d'],
  ['#0c8fb4', '#ff6a13', '#07181e'], ['#7f0f1c', '#e8c37a', '#160507'], ['#8fc31f', '#111411', '#fff'], ['#c9ccd1', '#c4101a', '#1a1c20'],
];
export const NUMBERS = [7, 21, 33, 58, 11, 77, 4, 89, 16, 42, 63, 95];

function livery(i) {
  const [A, B, C] = LIVERIES[i % LIVERIES.length], num = NUMBERS[i % NUMBERS.length], [c, g] = canvas(2048, 1024);
  // py: метри → пиксели; всяка половина е една страна на мотора
  const Y = y => 1024 - y / 1.25 * 1024;
  for (const left of [true, false]) {
    const ox = left ? 0 : 1024, X = z => ox + (left ? 1 - (z + 1.05) / 2.1 : (z + 1.05) / 2.1) * 1024;
    g.save(); g.beginPath(); g.rect(ox, 0, 1024, 1024); g.clip();
    g.fillStyle = A; g.fillRect(ox, 0, 1024, 1024);
    const poly = (col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(([z, y], k) => k ? g.lineTo(X(z), Y(y)) : g.moveTo(X(z), Y(y))); g.fill(); };
    poly(C, [[1.05, 0], [-1.05, 0], [-1.05, 0.36], [-0.25, 0.30], [0.2, 0.36], [0.42, 0.30], [1.05, 0.10]]);
    poly(B, [[0.30, 1.25], [0.02, 0.84], [-0.02, 0.62], [0.16, 0.46], [0.70, 0.40], [0.70, 0.46], [0.24, 0.52], [0.10, 0.64], [0.13, 0.82], [0.42, 1.25]]);
    poly(B, [[0.9, 0.93], [0.36, 0.99], [0.30, 0.955], [0.9, 0.87]]); poly(B, [[-0.45, 0.97], [-1.05, 1.02], [-1.05, 0.95], [-0.45, 0.93]]);
    const text = (t, z, y, h, col, w, it = true) => { g.save(); g.translate(X(z), Y(y)); g.font = `${it ? 'italic ' : ''}900 ${h}px "Sofia Sans Extra Condensed", "Arial Narrow", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; const m = g.measureText(t).width; g.scale(Math.min(1.5, w / m), 1); g.fillText(t, 0, 0); g.restore(); };
    const on = /^#(f|e|d|c9|8f)/.test(A) ? '#111' : '#fff';  text(String(num), 0.40, 0.752, 104, on, 84); text(String(num), -0.64, 0.90, 50, on, 44);
    // двете организации са на всеки мотор: едната е голяма отстрани, другата е на лепенка долу, и се редуват
    // вторият ред е разделен от двете страни на процепа в обтекателя
    const obr = i % 2 === 0, [t1, t2, t3] = obr ? [tr('ОБРАЗОВАНИЕ'), tr('БЕЗ'), tr('РАНИЦИ')] : [tr('ДАННИ'), tr('ЗА'), tr('ДОБРО')], front = left ? 0.475 : 0.462, back = left ? 0.262 : 0.215;
    text(t1, 0.36, 0.67, 50, on, 142); text(t2, left ? front : back, 0.612, 50, on, 56); text(t3, left ? back : front, 0.612, 50, on, 66);
    const sz = 0.035, sx = X(sz), sy = Y(0.325), w = 168, h = 50; g.fillStyle = obr ? '#125db0' : '#fff'; g.beginPath(); g.roundRect(sx - w / 2, sy - h / 2, w, h, 8); g.fill();
    if (obr) text(tr('ДАННИ ЗА ДОБРО'), sz, 0.321, 42, '#fff', 150); else if (obrLogo) g.drawImage(obrLogo, sx - 77, sy - 18, 154, 36); else text(tr('ОБРАЗОВАНИЕ БЕЗ РАНИЦИ'), sz, 0.321, 38, '#0a2a66', 150);
    g.restore();
  }
  return tex(c, { repeat: false });
}

let G = null;
// Малък четец на GLB: само мрежи, каквито пише tools/build-models.mjs
export async function glb(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const b = await r.arrayBuffer(), n = new DataView(b).getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, C = { 5126: Float32Array, 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array };
  const acc = i => { const a = j.accessors[i]; return new THREE.BufferAttribute(new C[a.componentType](b, 28 + n + j.bufferViews[a.bufferView].byteOffset, a.count * N[a.type]), N[a.type]); }, A = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', JOINTS_0: 'skinIndex', WEIGHTS_0: 'skinWeight' }, out = {};
  for (const m of j.meshes) { const g = out[m.name] = new THREE.BufferGeometry(), p = m.primitives[0]; for (const [k, i] of Object.entries(p.attributes)) g.setAttribute(A[k], acc(i)); g.setIndex(acc(p.indices)); }
  return { g: out, ...j.asset.extras };
}
let BK, RD, MT = null;
export async function loadModels() {
  if (MT) return; const at = f => new URL('../assets/' + f, import.meta.url).href, tl = new THREE.TextureLoader(), map = async (f, srgb) => { const t = await tl.loadAsync(at(f)); t.flipY = false; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const [b, r, c, o, n] = await Promise.all([glb(at('bike.glb')), glb(at('rider.glb')), map('rider-color.jpg', true), map('rider-orm.jpg'), map('rider-normal.jpg')]); BK = b; RD = r;
  for (const k of ['paint', 'paint_lo', 'mud', 'mud_lo']) { const g = BK.g[k], p = g.attributes.position, m = g.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) uv.set(paintUV({ y: p.getY(i), z: p.getZ(i) }, p.getX(i) || m.getX(i)), i * 2); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
  // Общ материал за механиката: цветът е по върхове, а алфата казва колко е метално
  const hw = new THREE.MeshStandardMaterial({ vertexColors: true }); hw.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.72, 0.27, vColor.a);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vColor.a;'); };
  MT = { hw, c, o, n, screen: new THREE.MeshPhysicalMaterial({ color: '#0c1116', roughness: 0.05, transparent: true, opacity: 0.45, side: THREE.DoubleSide, clearcoat: 1 }) };
}
const paintG = (g, col, metal) => { const q = g.clone(), n = q.attributes.position.count, a = new Float32Array(n * 4), k = new THREE.Color(col); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b, metal], i * 4); q.setAttribute('color', new THREE.BufferAttribute(a, 4)); return q; };
const cache = new Map(), once = (k, f) => cache.get(k) ?? (cache.set(k, f()), cache.get(k));
const join = (name, lo, list) => once(name + lo, () => mergeGeometries(list.map(([k, c, m]) => k.isBufferGeometry ? paintG(k, c, m) : paintG(BK.g[k + lo], c, m))));
// Спирачен диск: липсва в готовия модел в състезателен размер
const rotor = (r, x) => { const g = new THREE.CylinderGeometry(r, r, 0.005, 40, 1, true).rotateZ(Math.PI / 2), a = new THREE.RingGeometry(r * 0.8, r, 40).rotateY(Math.PI / 2), b = new THREE.RingGeometry(r * 0.8, r, 40).rotateY(-Math.PI / 2); g.deleteAttribute('uv'); a.deleteAttribute('uv'); b.deleteAttribute('uv'); a.translate(0.0025, 0, 0); b.translate(-0.0025, 0, 0); return mergeGeometries([g, a, b]).translate(x, 0, 0); };
const RIMS = ['#15161a', '#b9862c', '#15161a', '#d9dbde', '#a51420', '#15161a', '#b9862c', '#d9dbde', '#c4500e', '#b9862c', '#15161a', '#15161a'];

/* Екипът: червеното в текстурата е само сянка, върху нея слагаме цветовете на отбора според мястото по тялото в покой (метри) */
function leather(i) {
  const m = new THREE.MeshPhysicalMaterial({ map: MT.c, normalMap: MT.n, roughnessMap: MT.o, metalnessMap: MT.o, clearcoat: 0.35, clearcoatRoughness: 0.35 }), [A, B, C] = LIVERIES[i % LIVERIES.length].map(c => c[0] === '#' ? new THREE.Color(c) : c);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { cA: { value: A }, cB: { value: B }, cC: { value: C } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRest; uniform vec3 cA, cB, cC;
      float ab(float e, float v) { float w = max(fwidth(v), 1e-4); return smoothstep(e - w, e + w, v); }
      float bd(float a, float b, float v) { return ab(a, v) * (1.0 - ab(b, v)); }
      vec4 team(vec3 p) {
        float x = abs(p.x); vec3 K = vec3(0.007); vec4 c = vec4(cA, 0.0);
        if (p.y > 1.53) { c.rgb = mix(c.rgb, cB, max(bd(-0.032, 0.032, p.x) * step(1.69, p.y), bd(-0.024, 0.024, p.y - 1.635 + p.z * 0.4) * step(p.z, 0.03))); c.rgb = mix(c.rgb, cC, bd(0.024, 0.034, p.y - 1.635 + p.z * 0.4) * step(p.z, 0.03)); }
        else if (x > 0.19 && p.y < 1.43 && (p.y > 1.15 || x > 0.3)) { float t = (x - 0.157) / 0.285; c.rgb = mix(c.rgb, cB, max(bd(0.22, 0.42, t), bd(0.72, 0.78, t))); c.rgb = mix(c.rgb, K, max(bd(0.42, 0.46, t), ab(0.80, t))); c.a = 0.75 * ab(0.86, t); }
        else if (p.y < 0.97) { c.rgb = mix(c.rgb, cB, ab(0.17, x - (p.y - 0.75) * 0.10) * bd(0.60, 0.93, p.y)); c.rgb = mix(c.rgb, K, max(bd(0.43, 0.58, p.y) * ab(-0.01, p.z + x * 0.2), 1.0 - ab(0.33, p.y))); c.rgb = mix(c.rgb, cB, bd(0.24, 0.30, p.y)); c.a = 0.9 * (1.0 - ab(0.33, p.y)); }
        else { float y = p.y - x * 0.35; c.rgb = mix(c.rgb, cB, ab(1.33, y)); c.rgb = mix(c.rgb, K, max(bd(1.315, 1.33, y), 1.0 - ab(1.06, p.y))); c.rgb = mix(c.rgb, cB, bd(1.06, 1.08, p.y)); }
        return c;
      }`).replace('#include <map_fragment>', `vec3 t = texture2D(map, vMapUv).rgb; float rd = smoothstep(0.3, 0.6, (t.r - max(t.g, t.b)) / max(t.r, 0.004)), sh = clamp(t.r / 0.46, 0.0, 1.15); vec4 tm = team(vRest);
      diffuseColor.rgb = mix(mix(t, tm.rgb * sh, rd), tm.rgb * (0.6 + 0.4 * sh), tm.a);`);
  };
  return m;
}
const _x = V(0, 0, 0), _y = V(0, 0, 0), _z = V(0, 0, 0), _ma = new THREE.Matrix4(), _mb = new THREE.Matrix4();
const basis = (m, d, pole) => { _z.copy(d).normalize(); _x.copy(pole).cross(_z).normalize(); _y.copy(_z).cross(_x); return m.makeBasis(_x, _y, _z); };
// Завъртане, което праща посоката d0 (с ориентир p0) в d1 (с ориентир p1)
const aim = (q, d0, p0, d1, p1) => q.setFromRotationMatrix(basis(_ma, d1, p1).multiply(basis(_mb, d0, p0).transpose()));
function ik(a, b, l1, l2, pole, out) { // средна става между a и b
  const d = _t1.copy(b).sub(a); let L = d.length(); d.divideScalar(L); L = Math.min(L, (l1 + l2) * 0.999); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = _t2.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); return out.copy(a).addScaledVector(d, x).addScaledVector(p, h);
}
const _t1 = V(0, 0, 0), _t2 = V(0, 0, 0);

export class BikeModel {
  constructor(i) {
    const M = MT, pairs = this.pairs = [];
    // всяка част има близък и далечен вариант; lod() показва само единия
    const duo = (f, mat, parent, shadow = true) => ['', '_lo'].map(lo => { const q = new THREE.Mesh(f(lo), mat); q.castShadow = shadow; q.receiveShadow = true; parent.add(q); (pairs[lo ? 1 : 0] ??= []).push(q); return q; });
    this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'; this.body = new THREE.Group(); this.root.add(this.body); const HZ = 0.52; this.steer = new THREE.Group(); this.steer.position.z = HZ; this.body.add(this.steer); const front = new THREE.Group(); front.position.z = -HZ; this.steer.add(front);
    this.paint = new THREE.MeshPhysicalMaterial({ map: livery(i), roughness: 0.34, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
    duo(lo => BK.g['paint' + lo], this.paint, this.body); duo(lo => join('body', lo, [['dark', '#17181b', 0.15], ['metal', '#85888d', 0.9], ['pipe', '#8d8172', 0.95]]), M.hw, this.body); duo(lo => BK.g['screen' + lo], M.screen, this.body, false);
    this.lampMat = new THREE.MeshBasicMaterial({ color: '#500', side: THREE.DoubleSide }); duo(lo => BK.g['lamp' + lo], this.lampMat, this.body, false);
    duo(lo => BK.g['mud' + lo], this.paint, front); duo(lo => join('fork', lo, [['fork', '#1d1e21', 0.45], ['forkMetal', '#c08f35', 0.9]]), M.hw, front);
    const rim = RIMS[i % RIMS.length], [af, ar] = [BK.axleF, BK.axleR]; this.wf = new THREE.Group(); this.wf.position.set(...af); front.add(this.wf); this.wr = new THREE.Group(); this.wr.position.set(...ar); this.root.add(this.wr);
    duo(lo => join('wf' + rim, lo, [['tyreF', '#121314', 0], ['rimF', rim, 0.55], ['discF', '#8a8d92', 0.9], [rotor(0.15, 0.062), '#9a9da1', 0.95], [rotor(0.15, -0.062), '#9a9da1', 0.95]]), M.hw, this.wf); duo(lo => join('wr' + rim, lo, [['tyreR', '#121314', 0], ['rimR', rim, 0.55], ['discR', '#8a8d92', 0.9]]), M.hw, this.wr);
    // Пилот: костите са плосък списък в метри; в покой не са завъртени, затова кватернионът на костта е направо търсеното завъртане
    const R = this.rider = new THREE.Group(); this.root.add(R); this.bone = {}; const rest = this.rest = {}, bones = RD.bones.map((n, k) => { const b = new THREE.Bone(); R.add(b); this.bone[n] = b; rest[n] = V(...RD.rest[k]); return b; });
    this.skel = new THREE.Skeleton(bones, bones.map((_, k) => new THREE.Matrix4().makeTranslation(...RD.rest[k].map(x => -x)))); this.leather = leather(i); this.torso = this.head = new THREE.Group(); this.limbs = new THREE.Group(); R.add(this.torso, this.limbs);
    for (const [n, par] of [['core', this.torso], ['limbs', this.limbs]]) for (const lo of ['', '_lo']) { const q = new THREE.SkinnedMesh(RD.g[n + lo], this.leather); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.bind(this.skel, new THREE.Matrix4()); par.add(q); pairs[lo ? 1 : 0].push(q); }
    const hump = this.hump = new THREE.Mesh(once('hump', () => new THREE.SphereGeometry(1, 20, 14).scale(0.07, 0.15, 0.05).translate(0, 0.03, -0.095)), new THREE.MeshPhysicalMaterial({ color: LIVERIES[i % LIVERIES.length][0], roughness: 0.4, clearcoat: 0.5 })); hump.castShadow = true; this.bone.Spine2.add(hump);
    const d = (a, b) => rest[b].clone().sub(rest[a]); this.seg = {}; for (const s of ['L', 'R']) this.seg[s] = { up: d(s + '_UpperArm', s + '_Forearm'), fore: d(s + '_Forearm', s + '_Hand'), thigh: d(s + '_Thigh', s + '_Calf'), calf: d(s + '_Calf', s + '_Foot'), sh: d('Spine2', s + '_UpperArm'), cl: d('Spine2', s + '_Clavicle'), hip: d('Pelvis', s + '_Thigh') };
    this.sp = [['Spine', d('Pelvis', 'Spine')], ['Spine1', d('Spine', 'Spine1')], ['Spine2', d('Spine1', 'Spine2')], ['Neck', d('Spine2', 'Neck')], ['Head', d('Neck', 'Head')]];
    this.hang = 0; this.tuck = 0; this.knee = 0; this.sit = 0; this.t = Math.random() * 9; this.lod(false); this.pose({ lean: 0, tuck: 0, brake: 0, steer: 0 }, 0.5);
  }
  lod(far) { if (this.far === far) return; this.far = far; this.pairs[0].forEach(q => { q.visible = !far; }); this.pairs[1].forEach(q => { q.visible = far; }); }
  pose(p, dt) {
    const L = clamp(p.lean / 0.95, -1, 1); this.hang = damp(this.hang, Math.abs(L) < 0.12 ? 0 : L, 5, dt); this.tuck = damp(this.tuck, p.tuck, 5, dt); this.knee = damp(this.knee, smooth(0.35, 0.8, Math.abs(L)) * Math.sign(L), 6, dt); this.sit = damp(this.sit, p.brake, 5, dt);
    const H = this.hang, T = this.tuck, s = this.sit, B = this.bone, aH = Math.abs(H);
    // Таз и гръбнак: всеки прешлен се навежда повече от предишния
    B.Pelvis.position.set(H * 0.14, 0.925 - aH * 0.03 + s * 0.015 - T * 0.015, -0.40 - T * 0.08 + s * 0.02); const bend = 1 + T * 0.30 - s * 0.16, roll = -H * 0.16, yaw = H * 0.10;
    const tilt = k => _e2.set(k * bend, yaw * k, roll * (0.4 + k)); B.Pelvis.quaternion.setFromEuler(tilt(0.72));
    let prev = B.Pelvis; const ang = [0.92, 1.14, 1.3, 1.3]; this.sp.forEach(([n, d], k) => { const b = B[n]; b.position.copy(prev.position).add(_a.copy(d).applyQuaternion(prev.quaternion)); if (n !== 'Head') b.quaternion.setFromEuler(tilt(ang[k])); prev = b; });
    B.Neck.quaternion.setFromEuler(_e2.set(0.95 + T * 0.12, H * 0.2, -H * 0.05)); B.Head.position.copy(B.Neck.position).add(_a.copy(this.sp[4][1]).applyQuaternion(B.Neck.quaternion)); B.Head.quaternion.setFromEuler(_e2.set(0.2 + T * 0.12, H * 0.42, H * 0.2 + p.lean * 0.3));
    const S2 = B.Spine2;
    for (const [n, k] of [['L', 1], ['R', -1]]) {
      const g = this.seg[n], up = B[n + '_UpperArm'], fo = B[n + '_Forearm'], ha = B[n + '_Hand'], inner = k * H > 0;
      B[n + '_Clavicle'].position.copy(S2.position).add(_a.copy(g.cl).applyQuaternion(S2.quaternion)); B[n + '_Clavicle'].quaternion.copy(S2.quaternion); up.position.copy(S2.position).add(_a.copy(g.sh).applyQuaternion(S2.quaternion));
      ha.position.set(k * 0.215, 0.885, 0.345 + k * p.steer * 0.015); ik(up.position, ha.position, g.up.length(), g.fore.length(), _d.set(k * (inner ? 1.1 : 0.95), inner ? -0.75 : -0.45, -0.3), fo.position);
      aim(up.quaternion, g.up, _back, _a.copy(fo.position).sub(up.position), _b.set(k * 0.6, 0.8, -0.3)); aim(fo.quaternion, g.fore, _side.set(k, 0, 0), _a.copy(ha.position).sub(fo.position), _b.set(k * 0.35, 1, 0.1));
      // дланта върху дръжката: пръстите напред и надолу, палецът навътре
      aim(ha.quaternion, _down, _fwd, _a.set(k * 0.12, -0.62, 0.8), _b.set(-k, 0, 0));
      const th = B[n + '_Thigh'], ca = B[n + '_Calf'], ft = B[n + '_Foot'], inn = Math.max(0, k * this.knee), outr = Math.max(0, -k * this.knee);
      th.position.copy(B.Pelvis.position).add(_a.copy(g.hip).applyQuaternion(_q2.setFromEuler(_e2.set(0, 0, roll * 0.5)))); ft.position.set(k * 0.165, 0.415, -0.37);
      ik(th.position, ft.position, g.thigh.length(), g.calf.length(), _d.set(k * (0.34 + inn * 2 - outr * 0.12), 0.4 - inn * 0.35, 1 - inn * 0.35), ca.position);
      aim(th.quaternion, g.thigh, _fwd, _a.copy(ca.position).sub(th.position), _b.set(k * (0.1 + inn * 0.7), 1, 0.15)); aim(ca.quaternion, g.calf, _fwd, _a.copy(ft.position).sub(ca.position), _b.set(k * (0.15 + inn * 0.9), 0.25, 1)); ft.quaternion.setFromEuler(_e2.set(0.5, k * (0.12 + inn * 0.4), 0));
    }
  }
  // b: физика; lag: дроб между стъпките не е нужна при 120 Hz
  update(b, dt) {
    const T = b.T, i = b.proj.i, crash = b.state === 'crash', r = this.root; this.t += dt;
    const side = Math.sin(this.t * 71) * Math.sin(this.t * 43) * b.shake;
    r.position.set(b.x, b.y + Math.abs(side) * 0.03 + (crash ? 0.16 * smooth(0, 0.3, b.crashT) : 0), b.z);
    const c = Math.cos(b.h - T.h[i]); r.rotation.set(-b.pitch - Math.atan(T.slope[i]) * c, b.h + b.slip, -b.lean + side * 0.012);
    if (b.pitch > 0.001) { r.position.y += Math.sin(b.pitch) * 0.715; }
    this.body.position.y = -0.012 - Math.abs(side) * 0.012; this.body.rotation.x = b.susp * 0.022; this.steer.rotation.y = b.v < 14 ? b.steer * 0.28 * (1 - b.v / 14) : -b.slip * 0.7 + b.lean * 0.03;
    this.wf.rotation.x = b.wheel; this.wr.rotation.x = b.wheel * 0.97;
    this.lampMat.color.setRGB(b.brk > 0.1 ? 6 : 0.5, 0.02, 0.02);
    r.visible = !(b.ghost > 0 && Math.sin(b.ghost * 28) > 0.35);
    // Падане: пилотът се отделя и се плъзга
    if (crash) {
      // желаното положение е в световни координати, затова го прехвърляме в тези на легналия мотор
      const t = b.crashT, e = smooth(0, 0.45, t), s = b.crashSide, back = e * (0.4 + 1.5 * Math.min(1.7, t)), out = s * e * (0.5 + 0.35 * Math.min(2, t));
      if (t < 0.05 || this.crashYaw == null) this.crashYaw = b.h;
      _a.set(b.x - Math.sin(this.crashYaw) * back + Math.cos(this.crashYaw) * out, b.y - 0.62 * e + Math.sin(Math.min(1, t * 1.7) * Math.PI) * 0.3, b.z - Math.cos(this.crashYaw) * back - Math.sin(this.crashYaw) * out);
      _e.set(0.38 * e, this.crashYaw + s * Math.min(t, 1.5) * 1.3, s * (e * 0.35 - 1.25 * (1 - e) * b.lean * s * 0.5)); r.updateMatrixWorld(); _m2.copy(r.matrixWorld).invert().multiply(_m.compose(_a, _q.setFromEuler(_e), _one)).decompose(this.rider.position, this.rider.quaternion, _b);
    } else { this.crashYaw = null; this.rider.position.set(0, this.body.position.y, 0); this.rider.rotation.set(0, 0, 0); }
    this.pose({ lean: crash ? 0 : b.lean, tuck: b.tuck, brake: b.brk, steer: b.steer }, dt);
  }
}
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _e2 = new THREE.Euler(0, 0, 0, 'YXZ'), _one = V(1, 1, 1);
const _a = V(0, 0, 0), _b = V(0, 0, 0), _d = V(0, 0, 0), _side = V(0, 0, 0), _back = V(0, 0, -1), _fwd = V(0, 0, 1), _down = V(0, -1, 0);
