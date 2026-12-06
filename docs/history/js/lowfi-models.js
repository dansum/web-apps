// Разпознаваеми 3D модели за опростените сцени (lowfi.js).
// В данните обектът казва model: "<име>" — тогава вместо просто тяло (shape) се рисува моделът.
// Всеки модел се мащабира автоматично до size (най-голямото измерение, по подразбиране 1,2).
import { mat, THREE } from './kit.js';
import { coinModel, steleModel, scrollModel } from './exp/hist/sources.js';
import { amphora } from './exp/hist/thrace.js';

// Мистрия на археолог: ромбовидно стоманено острие, извита шийка и дървена дръжка.
function trowel() {
  const g = new THREE.Group();
  const steel = mat(0x9aa3ad, { metalness: 0.7, roughness: 0.35 });
  const blade = new THREE.Shape();
  blade.moveTo(0, 0.5); blade.lineTo(0.17, 0.12); blade.lineTo(0, 0); blade.lineTo(-0.17, 0.12); blade.closePath();
  const bm = new THREE.Mesh(new THREE.ExtrudeGeometry(blade, { depth: 0.012, bevelEnabled: false }), steel);
  bm.rotation.x = -Math.PI / 2; bm.position.set(0, 0.02, 0.0);
  g.add(bm);
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), steel);
  shank.position.set(0, 0.08, 0.05); shank.rotation.x = 0.69;
  g.add(shank);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.32, 14), mat(0x8a5a2b, { roughness: 0.8 }));
  handle.rotation.x = Math.PI / 2; handle.position.set(0, 0.14, 0.26);
  g.add(handle);
  // Наклонена към зрителя, за да се вижда острието.
  const tilt = new THREE.Group(); g.rotation.x = 0.75; g.position.y = 0.25; tilt.add(g);
  return tilt;
}

// Свитък, наклонен към зрителя, за да се виждат редовете.
function scrollTilted() {
  const g = new THREE.Group();
  const s = scrollModel(); s.rotation.x = 0.9; s.position.y = 0.2;
  g.add(s);
  return g;
}

// Монета, изправена като на поставка, за да се вижда образът.
function coinStand() {
  const g = new THREE.Group();
  const c = coinModel(); c.rotation.x = -0.25; c.position.y = 0.2;
  g.add(c);
  return g;
}

function amphoraModel() { const g = new THREE.Group(); g.add(amphora(0xb5651d)); return g; }

export const MODELS = {
  scroll: { make: scrollTilted, size: 1.3 },
  amphora: { make: amphoraModel, size: 1.4 },
  coin: { make: coinStand, size: 0.9 },
  stele: { make: steleModel, size: 1.5 },
  trowel: { make: trowel, size: 1.4 },
};

// Връща групата на модела, мащабирана до size, или null, ако няма такъв модел.
export function buildModel(name, size) {
  const def = MODELS[name];
  if (!def) return null;
  const inner = def.make();
  const box = new THREE.Box3().setFromObject(inner);
  const dims = box.getSize(new THREE.Vector3());
  const k = (size || def.size) / Math.max(dims.x, dims.y, dims.z, 1e-3);
  inner.scale.multiplyScalar(k);
  const g = new THREE.Group();
  g.add(inner);
  return g;
}
