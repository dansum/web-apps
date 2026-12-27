// Подготвя готовите модели за играта: мащаб, части, олекотени варианти. Пуска се само при смяна на модел.
//   node tools/moto/build-models.mjs <мотор.glb> <пилот.glb> <папка с node_modules: three, meshoptimizer>
// Източници и лицензи: assets/CREDITS.md
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
const [bikeSrc, riderSrc, mods] = process.argv.slice(2), at = p => import(pathToFileURL(`${mods}/node_modules/${p}`));
const T = await at('three/build/three.module.js'), { GLTFLoader } = await at('three/examples/jsm/loaders/GLTFLoader.js'), BU = await at('three/examples/jsm/utils/BufferGeometryUtils.js'), { MeshoptSimplifier: S } = await at('meshoptimizer/index.js');
await S.ready; const OUT = fileURLToPath(new URL('../../docs/moto/assets/', import.meta.url));

async function load(file) { // текстурите не ни трябват тук: маха ги, за да работи без браузър
  const b = readFileSync(file), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)); for (const m of j.materials) { for (const k of Object.keys(m)) if (/Texture$/.test(k)) delete m[k]; delete m.extensions; if (m.pbrMetallicRoughness) { delete m.pbrMetallicRoughness.baseColorTexture; delete m.pbrMetallicRoughness.metallicRoughnessTexture; } }
  delete j.textures; delete j.images; delete j.extensionsRequired; let s = Buffer.from(JSON.stringify(j)); s = Buffer.concat([s, Buffer.alloc((4 - s.length % 4) % 4, 32)]); const rest = b.subarray(20 + n), h = Buffer.alloc(20); b.copy(h, 0, 0, 20); h.writeUInt32LE(20 + s.length + rest.length, 8); h.writeUInt32LE(s.length, 12);
  const u = Buffer.concat([h, s, rest]); const g = await new GLTFLoader().parseAsync(u.buffer.slice(u.byteOffset, u.byteOffset + u.length), ''); g.scene.updateWorldMatrix(true, true); return g;
}
function simplify(g, ratio, err) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, [idx, e] = S.simplifyWithAttributes(new Uint32Array(g.index.array), p, 3, n, 3, [0.4, 0.4, 0.4], null, Math.floor(g.index.count * ratio / 3) * 3, err);
  const q = new T.BufferGeometry(), map = new Map(), out = new Uint32Array(idx.length); idx.forEach((v, i) => { if (!map.has(v)) map.set(v, map.size); out[i] = map.get(v); });
  for (const [k, a] of Object.entries(g.attributes)) { const d = new a.array.constructor(map.size * a.itemSize); for (const [o, w] of map) for (let c = 0; c < a.itemSize; c++) d[w * a.itemSize + c] = a.array[o * a.itemSize + c]; q.setAttribute(k, new T.BufferAttribute(d, a.itemSize)); }
  q.setIndex(new T.BufferAttribute(out, 1)); return q;
}
function writeGLB(file, parts, extras) {
  const bufs = [], views = [], acc = [], meshes = [], nodes = []; let off = 0;
  const put = (arr, type, target, mm) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), pad = (4 - b.length % 4) % 4; views.push({ buffer: 0, byteOffset: off, byteLength: b.length, target }); bufs.push(b, Buffer.alloc(pad)); off += b.length + pad; const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[type], C = { Float32Array: 5126, Uint8Array: 5121, Uint16Array: 5123, Uint32Array: 5125 }[arr.constructor.name]; const a = { bufferView: views.length - 1, componentType: C, count: arr.length / n, type }; if (mm) { a.min = [1e9, 1e9, 1e9]; a.max = [-1e9, -1e9, -1e9]; arr.forEach((v, i) => { a.min[i % 3] = Math.min(a.min[i % 3], v); a.max[i % 3] = Math.max(a.max[i % 3], v); }); } if (type === 'VEC4' && C === 5121 && put.norm) a.normalized = true; acc.push(a); return acc.length - 1; };
  for (const [name, g] of Object.entries(parts)) {
    const A = g.attributes, at = { POSITION: put(A.position.array, 'VEC3', 34962, true), NORMAL: put(A.normal.array, 'VEC3', 34962) }; if (A.uv) at.TEXCOORD_0 = put(A.uv.array, 'VEC2', 34962); if (A.skinIndex) { at.JOINTS_0 = put(A.skinIndex.array, 'VEC4', 34962); at.WEIGHTS_0 = put(A.skinWeight.array, 'VEC4', 34962); }
    const ix = A.position.count < 65535 ? new Uint16Array(g.index.array) : g.index.array; meshes.push({ name, primitives: [{ attributes: at, indices: put(ix, 'SCALAR', 34963) }] }); nodes.push({ name, mesh: meshes.length - 1 }); console.log(name, g.index.count / 3 | 0, 'триъг.');
  }
  let js = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'moto-duel', extras }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors: acc, bufferViews: views, buffers: [{ byteLength: off }] })); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
  const h = Buffer.alloc(20), h2 = Buffer.alloc(8); h.write('glTF'); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + off, 8); h.writeUInt32LE(js.length, 12); h.write('JSON', 16); h2.writeUInt32LE(off, 0); h2.write('BIN\0', 4); writeFileSync(OUT + file, Buffer.concat([h, js, h2, ...bufs])); console.log(file, (28 + js.length + off) / 1e6, 'MB');
}

/* Мотор: източникът гледа по +x; играта: +z напред, +y нагоре, +x наляво, метри */
{
  const g = await load(bikeSrc), s = 1.43 / 6.345, M = new T.Matrix4().set(0, 0, -s, -0.165 * s, 0, s, 0, 1.66 * s, s, 0, 0, 0.7325 * s, 0, 0, 0, 1);
  const skip = new Set([22, 24, 25, 27, 28, 30, 32, 34, 35, 124, 132, 133, 134, 136, 138, 144].map(n => 'Object_' + n));   // огледала, мигачи, рег. номер
  const num = (...n) => new Set(n.map(x => 'Object_' + x)), wf = num(12, 14, 16), wr = num(102, 104, 107, 152), fork = num(109, 110, 112, 114, 116, 118, 120, 122, 126, 128, 130), paint = num(19, 37, 39, 41, 43, 47, 49, 53), P = {};
  g.scene.traverse(m => {
    if (!m.isMesh || skip.has(m.name)) return; const mt = m.material.name, metal = /00[4567]$/.test(mt);
    let k = m.name === 'Object_17' ? 'tyreF' : m.name === 'Object_105' ? 'tyreR' : wf.has(m.name) ? (mt === 'Material' ? 'rimF' : 'discF') : wr.has(m.name) ? (mt === 'Material' ? 'rimR' : 'discR') : m.name === 'Object_100' ? 'mud' : fork.has(m.name) ? (metal ? 'forkMetal' : 'fork') : paint.has(m.name) ? 'paint' : m.name === 'Object_51' ? 'screen' : /Object_5[89]$/.test(m.name) ? 'lamp' : mt === 'Material.007' ? 'pipe' : metal || mt === 'material_0' ? 'metal' : 'dark';
    const q = new T.BufferGeometry(); q.setAttribute('position', m.geometry.attributes.position.clone()); q.setIndex(m.geometry.index); q.applyMatrix4(m.matrixWorld).applyMatrix4(M); (P[k] ??= []).push(q.toNonIndexed());
  });
  const parts = {}, ex = {};
  for (const [k, l] of Object.entries(P)) {
    parts[k] = BU.mergeGeometries(l);
  }
  for (const [e, t] of [['F', 'tyreF'], ['R', 'tyreR']]) { parts[t].computeBoundingBox(); const c = parts[t].boundingBox.getCenter(new T.Vector3()); ex['axle' + e] = [0, c.y, c.z].map(v => +v.toFixed(4)); for (const k of ['tyre', 'rim', 'disc']) parts[k + e].translate(0, -c.y, -c.z); }
  // далечен вариант: сваряваме върховете, махаме дреболиите и чак накрая смятаме нормалите
  const far = (q, ratio) => { const w = BU.mergeVertices(q, 1e-3), [ix] = S.simplify(new Uint32Array(w.index.array), w.attributes.position.array, 3, Math.floor(w.index.count * ratio / 3) * 3, 0.06, ['Prune', 'Permissive']); w.setIndex(new T.BufferAttribute(ix, 1)); return w.toNonIndexed(); };
  const out = {}, finish = (q, a) => BU.mergeVertices(BU.toCreasedNormals(q, a), 1e-4);
  for (const [k, q] of Object.entries(parts)) { const a = k === 'paint' || k === 'mud' ? 0.95 : 0.7; out[k] = finish(q, a); const n = q.attributes.position.count / 3; out[k + '_lo'] = finish(far(q, n < 300 ? 0.7 : k === 'paint' ? 0.4 : /^(tyre|rim)/.test(k) ? 0.45 : 0.12), a); }
  writeGLB('bike.glb', out, ex);
}

/* Пилот: свиваме пръстите около дръжката, пръстите минават към дланта, покой = всички кости без завъртане */
{
  const g = await load(riderSrc); let sk; g.scene.traverse(m => { if (m.isSkinnedMesh) sk = m; }); const s = 1.8 / 4.7, B = sk.skeleton.bones, geo = sk.geometry, short = n => n.replace(/^Bip001_?/, '').replace(/_\d+$/, '').replace(/^_?(\d+)$/, 'Root'), names = B.map(b => short(b.name));
  sk.skeleton.pose(); g.scene.updateWorldMatrix(true, true); 
  const bind = sk.bindMatrix, wp = B.map(b => new T.Vector3().setFromMatrixPosition(b.matrixWorld)), byName = n => B[names.indexOf(n)];
  // пръстите се въртят около посоката на палеца (световна z)
  for (const [side, sg] of [['L', -1], ['R', 1]]) for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) { const b = byName(`${side}_Finger${f}${j || ''}`); if (!b) continue; const a = f ? [1.15, 1.25, 0.8][j] : [0.5, 0.5, 0.5][j], q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), sg * a), pw = b.parent.getWorldQuaternion(new T.Quaternion()), w = b.getWorldQuaternion(new T.Quaternion()); b.quaternion.copy(pw.invert().multiply(q).multiply(w)); b.updateWorldMatrix(false, true); }
  sk.skeleton.update(); const keep = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L_Clavicle', 'L_UpperArm', 'L_Forearm', 'L_Hand', 'R_Clavicle', 'R_UpperArm', 'R_Forearm', 'R_Hand', 'L_Thigh', 'L_Calf', 'L_Foot', 'R_Thigh', 'R_Calf', 'R_Foot'];
  const to = names.map(n => keep.includes(n) ? keep.indexOf(n) : /Finger/.test(n) ? keep.indexOf(n[0] + '_Hand') : /Toe/.test(n) ? keep.indexOf(n[0] + '_Foot') : 0), N = geo.attributes.position.count, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), si = new Uint8Array(N * 4), sw = new Float32Array(N * 4), v = new T.Vector3(), m4 = new T.Matrix4(), m = new T.Matrix4(), nm = new T.Matrix3();
  for (let i = 0; i < N; i++) {
    m.elements.fill(0); const acc = new Map(); let W = 0;
    for (let k = 0; k < 4; k++) { const b = geo.attributes.skinIndex.getComponent(i, k), w = geo.attributes.skinWeight.getComponent(i, k); if (!w) continue; W += w; m4.fromArray(sk.skeleton.boneMatrices, b * 16); for (let e = 0; e < 16; e++) m.elements[e] += m4.elements[e] * w; acc.set(to[b], (acc.get(to[b]) || 0) + w); }
    m.multiply(bind); v.fromBufferAttribute(geo.attributes.position, i).applyMatrix4(m).divideScalar(W).multiplyScalar(s).toArray(pos, i * 3); nm.setFromMatrix4(m); v.fromBufferAttribute(geo.attributes.normal, i).applyMatrix3(nm).normalize().toArray(nor, i * 3);
    [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(([b, w], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = w / W; });
  }
  const all = new T.BufferGeometry(); all.setAttribute('position', new T.BufferAttribute(pos, 3)); all.setAttribute('normal', new T.BufferAttribute(nor, 3)); all.setAttribute('uv', new T.BufferAttribute(new Float32Array(geo.attributes.uv.array), 2)); all.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); all.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); all.setIndex(new T.BufferAttribute(new Uint32Array(geo.index.array), 1));
  const cut = g0 => { const L = { core: [], limbs: [] }, ix = g0.index.array; for (let i = 0; i < ix.length; i += 3) { const b = keep[g0.attributes.skinIndex.getX(ix[i])]; (/Arm|arm|Hand|Thigh|Calf|Foot/.test(b) ? L.limbs : L.core).push(ix[i], ix[i + 1], ix[i + 2]); } return Object.fromEntries(Object.entries(L).map(([k, a]) => { const q = g0.clone(); q.setIndex(new T.BufferAttribute(new Uint32Array(a), 1)); return [k, simplify(q, 1, 0)]; })); };
  const hi = cut(all), lo = cut(simplify(all, 0.22, 0.03));
  writeGLB('rider.glb', { core: hi.core, limbs: hi.limbs, core_lo: lo.core, limbs_lo: lo.limbs }, { bones: keep, rest: keep.map(n => wp[names.indexOf(n)].clone().multiplyScalar(s).toArray().map(x => +x.toFixed(4))) });
}
