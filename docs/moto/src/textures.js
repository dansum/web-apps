// Всички текстури се рисуват в браузъра (процедурно), затова играта няма външни файлове с картинки.
import { tr } from './lang.js';
import * as THREE from 'three';
import { clamp, rng, TAU } from './util.js';

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function tex(c, { srgb = true, repeat = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso; return t;
}

// Периодичен шум (плочките се съединяват без шев)
function tileNoise(size, cells, seed) {
  const r = rng(seed), g = new Float32Array(cells * cells).map(r), out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size * cells, v = y / size * cells, xi = u | 0, yi = v | 0;
    let fx = u - xi, fy = v - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x1 = (xi + 1) % cells, y1 = (yi + 1) % cells;
    out[y * size + x] = (g[yi * cells + xi] * (1 - fx) + g[yi * cells + x1] * fx) * (1 - fy) + (g[y1 * cells + xi] * (1 - fx) + g[y1 * cells + x1] * fx) * fy;
  }
  return out;
}
function tileFbm(size, cells, oct, seed, gain = 0.5) {
  const out = new Float32Array(size * size); let a = 1, sum = 0;
  for (let o = 0; o < oct; o++) { const n = tileNoise(size, Math.min(size, cells << o), seed + o * 31); for (let i = 0; i < out.length; i++) out[i] += n[i] * a; sum += a; a *= gain; }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}
function fromPixels(size, fn, opt) {
  const [c, g] = canvas(size, size), im = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const p = fn(i); im.data[i * 4] = p[0]; im.data[i * 4 + 1] = p[1]; im.data[i * 4 + 2] = p[2]; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return tex(c, opt);
}
export function normalFrom(h, size, k) {
  return fromPixels(size, i => {
    const x = i % size, y = i / size | 0, w = size - 1;
    const dx = h[y * size + ((x - 1) & w)] - h[y * size + ((x + 1) & w)], dy = h[((y - 1) & w) * size + x] - h[((y + 1) & w) * size + x];
    const l = Math.hypot(dx * k, dy * k, 1);
    return [(dx * k / l * 0.5 + 0.5) * 255, (dy * k / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255];
  }, { srgb: false });
}
function grayOf(c, size) { const d = c.getContext('2d').getImageData(0, 0, size, size).data, h = new Float32Array(size * size); for (let i = 0; i < h.length; i++) h[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765; return h; }

let cache = null;
export function surfaces() {
  if (cache) return cache;
  const S = 512, r = rng(5), o = {};
  // Асфалт: дребен чакъл в битум
  const fine = tileFbm(S, 128, 2, 1), mid = tileFbm(S, 16, 4, 2);
  const stones = new Float32Array(S * S).fill(0);
  for (let i = 0; i < 26000; i++) { const x = r() * S | 0, y = r() * S | 0, b = r(); for (const [a, c] of [[0, 0], [1, 0], [0, 1]]) stones[((y + c) % S) * S + (x + a) % S] = b; }
  const ah = fine.map((v, i) => v * 0.6 + stones[i] * 0.4);
  o.asph = fromPixels(S, i => { const v = 118 + (fine[i] - 0.5) * 70 + (mid[i] - 0.5) * 50 + stones[i] * 34; return [v * 1.03, v, v * 0.95]; });
  o.asphN = normalFrom(ah, S, 1.7);
  // Трева: хиляди щрихи
  const [gc, g] = canvas(S, S); g.fillStyle = '#4c5f2a'; g.fillRect(0, 0, S, S); g.lineCap = 'round';
  for (let i = 0; i < 26000; i++) {
    const x = r() * S, y = r() * S, a = r() * TAU, l = 4 + r() * 9, t = i / 26000, b = r();
    g.strokeStyle = `hsl(${68 + b * 24},${32 + r() * 22}%,${15 + t * 20 + b * 9}%)`; g.lineWidth = 0.8 + r();
    for (const ox of [0, x < 12 ? S : x > S - 12 ? -S : 0]) for (const oy of [0, y < 12 ? S : y > S - 12 ? -S : 0]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); }
  }
  o.grass = tex(gc); o.grassN = normalFrom(grayOf(gc, S), S, 2.6);
  // Чакъл
  const [kc, k] = canvas(S, S); k.fillStyle = '#6d6353'; k.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const x = r() * S, y = r() * S, q = 2 + r() * 4.5, b = r();
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      if (x + ox < -8 || x + ox > S + 8 || y + oy < -8 || y + oy > S + 8) continue;
      k.fillStyle = `hsla(${32 + b * 10},${12 + b * 10}%,${26 + b * 12}%,.8)`; k.beginPath(); k.ellipse(x + ox + 1, y + oy + 1.3, q, q * 0.75, b * 6, 0, TAU); k.fill();
      k.fillStyle = `hsl(${32 + b * 10},${10 + b * 14}%,${52 + b * 24}%)`; k.beginPath(); k.ellipse(x + ox, y + oy, q, q * 0.7, b * 6, 0, TAU); k.fill();
    }
  }
  o.gravel = tex(kc); o.gravelN = normalFrom(grayOf(kc, S), S, 3);
  // Пясък с вълнички
  const w1 = tileFbm(S, 4, 4, 9), w2 = tileFbm(S, 64, 3, 12);
  const sh = w1.map((v, i) => Math.sin((i / S | 0) / S * TAU * 14 + v * 9) * 0.5 + 0.5);
  o.sand = fromPixels(S, i => { const v = 0.8 + sh[i] * 0.1 + w2[i] * 0.16; return [205 * v, 172 * v, 128 * v]; });
  o.sandN = normalFrom(sh.map((v, i) => v * 0.5 + w2[i] * 0.3), S, 3);
  // Скала
  const rk = tileFbm(S, 4, 7, 21, 0.62), rk2 = tileFbm(S, 9, 5, 33);
  const rh = rk.map((v, i) => Math.abs(v - 0.5) * 1.6 + rk2[i] * 0.4);
  o.rock = fromPixels(S, i => { const v = 0.45 + rh[i] * 0.95; return [138 * v, 130 * v, 120 * v]; });
  o.rockN = normalFrom(rh, S, 7);
  // Широк шум за разчупване на повторенията: R, G, B са три различни мащаба
  const n1 = tileFbm(256, 4, 5, 41), n2 = tileFbm(256, 8, 4, 52), n3 = tileFbm(256, 32, 3, 63);
  o.noise = fromPixels(256, i => [clamp((n1[i] - 0.5) * 1.7 + 0.5, 0, 1) * 255, clamp((n2[i] - 0.5) * 1.7 + 0.5, 0, 1) * 255, n3[i] * 255], { srgb: false });
  // Водни вълни
  const wh = tileFbm(S, 8, 5, 71, 0.55); o.waterN = normalFrom(wh, S, 5);
  return cache = o;
}

// Измислени спонсори за рекламните пана
const ADS = [
  [tr('ВИХЪР'), '#d3171e', '#fff'], ['ORBITA', '#f4f4f0', '#12306b'], [tr('БАЛКАН ОЙЛ'), '#0b4d3a', '#f3e9c6'], ['TRAKTA', '#14161a', '#ff5a1f'],
  [tr('ПЛАНИНСКА ВОДА'), '#0f6fb7', '#fff'], ['HELIOS', '#f7c600', '#181818'], [tr('СКОК'), '#fff', '#c4122f'], ['NORDWIND', '#1c2f5c', '#d8e6ff'],
];
export function adsTexture() {
  const [c, g] = canvas(4096, 128);
  ADS.forEach(([t, bg, fg], i) => {
    const x = i * 512; g.fillStyle = bg; g.fillRect(x, 0, 512, 128);
    g.fillStyle = fg; g.font = 'italic 900 78px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.translate(x + 256, 68); const w = g.measureText(t).width; g.scale(Math.min(1.25, 450 / w), 1); g.fillText(t, 0, 0); g.restore();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 3, 128);
  });
  const im = g.createLinearGradient(0, 0, 0, 128); im.addColorStop(0, 'rgba(255,255,255,.12)'); im.addColorStop(0.7, 'rgba(0,0,0,0)'); im.addColorStop(1, 'rgba(30,24,15,.5)');
  g.fillStyle = im; g.fillRect(0, 0, 4096, 128);
  const t = tex(c); return t;
}
export function fenceTexture() {
  const [c, g] = canvas(256, 256); g.strokeStyle = 'rgba(205,210,215,1)'; g.lineWidth = 3;
  for (let i = -256; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke(); }
  return tex(c);
}
export function crowdTexture() {
  const [c, g] = canvas(512, 128), r = rng(8);
  for (let i = 0; i < 8; i++) {
    const x = i * 64 + 32, up = i % 3 === 0;
    const skin = ['#e3b594', '#c98f68', '#f0cbb0', '#8d5a3c'][i % 4];
    g.fillStyle = '#2b3140'; g.fillRect(x - 13, 88, 26, 40);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 17, 44, 34, 52, 10); g.fill();
    g.strokeStyle = '#eee'; g.lineWidth = 9; g.lineCap = 'round';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 14, 52); up ? g.lineTo(x + s * 22, 16) : g.lineTo(x + s * 20, 82); g.stroke(); g.fillStyle = skin; g.beginPath(); g.arc(x + s * (up ? 22 : 20), up ? 12 : 84, 5, 0, TAU); g.fill(); }
    g.fillStyle = skin; g.beginPath(); g.ellipse(x, 30, 9.5, 12, 0, 0, TAU); g.fill();
    g.fillStyle = ['#2a1b12', '#c4122f', '#111', '#6b4423', '#f1f1f1', '#1b3f8a', '#3a2a1c', '#d8a63a'][i]; g.beginPath(); g.ellipse(x, 24, 11, 9, 0, Math.PI, TAU); g.fill();
  }
  return tex(c, { repeat: false });
}
function leafTex(kind) {
  const [c, g] = canvas(256, 256), r = rng(kind.length * 13);
  g.lineCap = 'round';
  if (kind === 'pine') {
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 26; i++) {
      const y = 252 - i * 9.6, w = (1 - i / 27) * 112 + 10;
      for (const s of [-1, 1]) {
        const ex = 128 + s * w * (0.8 + r() * 0.25), ey = y - w * 0.5 - r() * 10;
        g.strokeStyle = '#3a2a1c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(128, y); g.lineTo(ex, ey); g.stroke();
        for (let j = 0; j < 26; j++) { const t = j / 26, x = 128 + (ex - 128) * t, yy = y + (ey - y) * t, a = -Math.PI / 2 + (r() - 0.5) * 2.4 + s * 0.5; g.strokeStyle = `hsl(${105 + r() * 32},${26 + r() * 16}%,${14 + pass * 6 + r() * 11}%)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + Math.cos(a) * 11, yy + Math.sin(a) * 11); g.stroke(); }
      }
    }
  } else if (kind === 'leaf') {
    for (let i = 0; i < 520; i++) {
      const a = r() * TAU, q = Math.sqrt(r()) * 112, x = 128 + Math.cos(a) * q, y = 128 + Math.sin(a) * q, l = i / 520;
      g.fillStyle = `hsl(${78 + r() * 30},${34 + r() * 18}%,${12 + l * 20 + r() * 8}%)`; g.beginPath(); g.ellipse(x, y, 9 + r() * 5, 4 + r() * 3, r() * 6, 0, TAU); g.fill();
    }
  } else {
    g.strokeStyle = '#7d8a3c'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 6); g.stroke();
    for (let i = 0; i < 120; i++) { const y = 250 - i * 2.05, w = 112 * Math.sin(Math.PI * clamp(i / 120 * 0.9 + 0.12, 0, 1)) + 8; for (const s of [-1, 1]) { g.strokeStyle = `hsl(${74 + r() * 24},${36 + r() * 16}%,${26 + r() * 18}%)`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * w * 0.6, y - 16, 128 + s * w, y - 6 + r() * 8); g.stroke(); } }
  }
  // Разливаме цвета под прозрачните пиксели, за да няма тъмни ръбове в мип-нивата
  const im = g.getImageData(0, 0, 256, 256), d = im.data; let R = 0, G = 0, B = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; }
  const data = new Uint8Array(d.length);
  for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; data[i] = a > 40 ? d[i] : R / n; data[i + 1] = a > 40 ? d[i + 1] : G / n; data[i + 2] = a > 40 ? d[i + 2] : B / n; data[i + 3] = a; }
  const flip = new Uint8Array(d.length); for (let y = 0; y < 256; y++) flip.set(data.subarray((255 - y) * 1024, (256 - y) * 1024), y * 1024);
  const t = new THREE.DataTexture(flip, 256, 256); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
const leaves = {};
export const leaf = k => leaves[k] ||= leafTex(k);
export function tuftTexture() {
  const [c, g] = canvas(128, 64), r = rng(77); g.lineCap = 'round';
  for (let i = 0; i < 90; i++) { const x = 8 + r() * 112, h = 20 + r() * 40, b = (r() - 0.5) * 26; g.strokeStyle = `hsl(${68 + r() * 26},${34 + r() * 20}%,${22 + r() * 22}%)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x, 64 - h * 0.6, x + b, 64 - h); g.stroke(); }
  return tex(c, { repeat: false });
}
export function softDot() { const [c, g] = canvas(64, 64), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.2, 'rgba(255,255,255,.52)'); q.addColorStop(0.45, 'rgba(255,255,255,.17)'); q.addColorStop(0.72, 'rgba(255,255,255,.04)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return tex(c, { repeat: false }); }
export function boardTexture(txt, bg, fg) { const [c, g] = canvas(128, 128); g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.fillStyle = fg; g.font = '900 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 70); return tex(c, { repeat: false }); }
