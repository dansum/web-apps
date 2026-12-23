// Исторически източници като 3D модели: монета, каменна плоча с надпис, свитък.
// Ползват се в 3.1.1 (izvori.js) и в опростените сцени (lowfi-models.js).
import { mat, THREE } from '../../kit.js';
import { M } from './architecture.js';

export const BRONZE = 0xa8743a, GOLD = 0xd4af37;
export function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  return t;
}
export const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// Букви, издълбани в камък или написани с мастило. Буквите са само за картинка.
export function letters(x, w, h, { color, rows, font, pad = 12, seed = 5, abc = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΩ' }) {
  x.fillStyle = color; x.font = font;
  const r = rnd(seed);
  for (let row = 0; row < rows; row++) {
    let s = ''; const n = 7 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) s += abc[Math.floor(r() * abc.length)];
    x.fillText(s, pad, pad + 18 + (row * (h - pad * 2 - 10)) / rows);
  }
}

export function coinModel() {
  const face = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#b07a40'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#7a4f24'; x.beginPath(); x.arc(64, 60, 26, 0, Math.PI * 2); x.fill();   // глава в профил
    x.fillStyle = '#b07a40'; x.beginPath(); x.arc(74, 54, 18, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#7a4f24'; x.fillRect(40, 84, 48, 8);
    x.font = 'bold 15px serif'; x.fillStyle = '#5a3a18';
    'ΒΑΣΙΛΕΩΣ'.split('').forEach((ch, i) => { const a = Math.PI * (0.8 + (i / 8) * 1.4); x.save(); x.translate(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); x.rotate(a + Math.PI / 2); x.fillText(ch, -5, 5); x.restore(); });
  });
  const side = mat(BRONZE, { metalness: 0.6, roughness: 0.4 });
  const faceM = new THREE.MeshStandardMaterial({ map: face, metalness: 0.5, roughness: 0.45 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 28), [side, faceM, faceM]);
  m.rotation.x = Math.PI / 2 - 0.45;
  const g = new THREE.Group(); g.add(m);
  return g;
}
export function steleModel() {
  const face = canvasTex(128, 192, (x, w, h) => {
    x.fillStyle = '#d8ccb2'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(90,75,55,0.6)'; x.lineWidth = 4; x.strokeRect(8, 8, w - 16, h - 16);
    letters(x, w, h, { color: '#5b4c38', rows: 7, font: 'bold 17px serif', pad: 16, seed: 7 });
    const r = rnd(4); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(80,70,50,${r() * 0.25})`; x.fillRect(r() * w, r() * h, 3, 2); }
  });
  const stone = M(0xcfc3a8, { tex: 'limestone' });
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.14), [stone, stone, stone, stone, new THREE.MeshStandardMaterial({ map: face, roughness: 0.85 }), stone]);
  body.position.y = 0.39; g.add(body);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 20, 1, false, -Math.PI / 2, Math.PI), stone);
  top.rotation.x = -Math.PI / 2; top.position.y = 0.78; g.add(top);
  // Отчупено ъгълче.
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.16), mat(0x8c7a5c, { flat: true }));
  chip.position.set(0.25, 0.05, 0); chip.rotation.z = 0.6; g.add(chip);
  return g;
}
export function inkTex(seed, abc) {
  return canvasTex(128, 160, (x, w, h) => {
    x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(40,30,20,0.85)'; x.lineWidth = 1.6;
    const r = rnd(seed);
    for (let row = 0; row < 9; row++) {
      const y = 20 + row * 15; x.beginPath(); x.moveTo(12, y);
      for (let px = 12; px < w - 12; px += 4) x.lineTo(px, y + Math.sin(px * 0.6 + row) * 2.5 + (r() - 0.5) * 2);
      x.stroke();
    }
    if (abc) { x.fillStyle = '#8a1f1f'; x.font = 'bold 26px serif'; x.fillText(abc, 12, 22); }
  });
}
export function scrollModel() {
  const g = new THREE.Group();
  const paper = mat(0xe8d6a8);
  for (const x of [-0.2, 0.2]) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 14), paper); roll.rotation.x = Math.PI / 2; roll.position.set(x, 0.055, 0); g.add(roll);
    for (const z of [-0.24, 0.24]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat(0x6b4524)); k.position.set(x, 0.055, z); g.add(k); }
  }
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ map: inkTex(8), roughness: 0.9, side: THREE.DoubleSide }));
  sheet.rotation.x = -Math.PI / 2; sheet.rotation.z = Math.PI / 2; sheet.position.y = 0.02; g.add(sheet);
  return g;
}
