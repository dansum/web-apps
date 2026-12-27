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

// Рекламните пана: „Образование без раници“ и „Данни за добро“
export let obrLogo = null;
export async function loadAds() {
  if (obrLogo) return;
  try {   // без точни размери Firefox не рисува SVG върху платно
    const t = (await (await fetch('media/obr-logo.svg')).text()).replace('width="100%" height="100%"', 'width="1502" height="350"'), im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t); await im.decode(); obrLogo = im;
  } catch { /* остават само надписите */ }
}
export function adsTexture() {
  const [c, g] = canvas(4096, 128), W = 1024;
  const text = (t, x, w, fg, font) => { g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(x, 68); const m = g.measureText(t).width; g.scale(Math.min(1.25, w / m), 1); g.fillText(t, 0, 0); g.restore(); };
  const bold = '900 84px "Sofia Sans Extra Condensed", "Arial Narrow", Arial, sans-serif';
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, 128);
  if (obrLogo) for (const x of [38, 550]) g.drawImage(obrLogo, x, 14, 429, 100); else text(tr('ОБРАЗОВАНИЕ БЕЗ РАНИЦИ'), 512, 940, '#0a2a66', bold);
  g.fillStyle = '#125db0'; g.fillRect(W, 0, W, 128); text(tr('ДАННИ ЗА ДОБРО'), W * 1.5, 900, '#fff', bold);
  g.fillStyle = '#0a2a66'; g.fillRect(W * 2, 0, W, 128); text(tr('ОБРАЗОВАНИЕ БЕЗ РАНИЦИ'), W * 2.5, 940, '#fff', bold);
  // знакът от data-for-good.bg: три реда между черни линии, последната е синя
  g.fillStyle = '#fff'; g.fillRect(W * 3, 0, W, 128);
  for (const x of [W * 3 + 38, W * 3 + 550]) [[tr('данни'), tr('Образование')], [tr('за'), tr('Демокрация и')], [tr('добро'), tr('Околна среда')]].forEach(([a, b], i) => {
    const y = 34 + i * 35; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = i === 2 ? '#125db0' : '#000'; g.font = 'bold 30px ui-monospace, Menlo, Consolas, "Liberation Mono", monospace'; g.fillText(a, x, y);
    g.textAlign = 'right'; g.fillStyle = '#000'; g.font = '30px ui-monospace, Menlo, Consolas, "Liberation Mono", monospace'; g.fillText(b, x + 429, y); if (!i) g.fillRect(x, 5, 429, 5); g.fillStyle = i === 2 ? '#125db0' : '#000'; g.fillRect(x, y + 6, 429, 5);
  });
  g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) g.fillRect(i * W, 0, 3, 128);
  const im = g.createLinearGradient(0, 0, 0, 128); im.addColorStop(0, 'rgba(255,255,255,.06)'); im.addColorStop(0.7, 'rgba(0,0,0,0)'); im.addColorStop(1, 'rgba(30,24,15,.35)');
  g.fillStyle = im; g.fillRect(0, 0, 4096, 128);
  return tex(c);
}
// Фасади: 4 вида, всяка клетка е 2 прозореца × 2 етажа; и партер с витрини
export function facadeTexture(kind) {
  const [c, g] = canvas(512, 512), r = rng(kind * 31 + 5), S = 256;
  g.fillStyle = '#f0ece4'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 26); }
  const glass = (x, y, w, h) => { const q = g.createLinearGradient(x, y, x + w, y + h), k = r() * 26; q.addColorStop(0, `rgb(${58 + k},${74 + k},${90 + k})`); q.addColorStop(1, `rgb(${22 + k},${29 + k},${38 + k})`); g.fillStyle = q; g.fillRect(x, y, w, h); if (r() < 0.45) { g.fillStyle = 'rgba(235,228,212,.55)'; g.fillRect(x, y, w * (r() < 0.5 ? 0.4 : 1), h * (0.3 + r() * 0.6)); } };
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const X = i * S, Y = j * S;
    if (kind === 0) {        // стара градска къща: висок прозорец с корниз
      g.fillStyle = '#fffdf8'; g.fillRect(X + 72, Y + 44, 112, 176); glass(X + 84, Y + 56, 88, 154); g.fillStyle = '#fffdf8'; g.fillRect(X + 124, Y + 56, 8, 154); g.fillRect(X + 84, Y + 100, 88, 7);
      g.fillStyle = '#fffdf8'; g.fillRect(X + 60, Y + 30, 136, 14); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(X + 62, Y + 44, 132, 6); g.fillStyle = '#ddd6ca'; g.fillRect(X + 62, Y + 220, 132, 10); g.fillStyle = '#e2dccf'; g.fillRect(X, Y + 244, S, 12);
    } else if (kind === 1) { // блок с балкони
      if (i) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X + 14, Y + 34, 228, 200); glass(X + 34, Y + 50, 120, 150); g.fillStyle = '#cfcac0'; g.fillRect(X + 8, Y + 146, 240, 88); g.fillStyle = 'rgba(0,0,0,.16)'; for (let q = 0; q < 12; q++) g.fillRect(X + 16 + q * 20, Y + 152, 3, 78); g.fillStyle = '#e9e5dc'; g.fillRect(X + 6, Y + 140, 244, 9); }
      else { glass(X + 56, Y + 70, 144, 112); g.strokeStyle = '#f7f5f0'; g.lineWidth = 9; g.strokeRect(X + 56, Y + 70, 144, 112); g.fillStyle = '#f7f5f0'; g.fillRect(X + 124, Y + 70, 8, 112); }
      g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(X, Y + 250, S, 5);
    } else if (kind === 2) { // панел с редове прозорци
      glass(X + 26, Y + 74, 204, 108); g.fillStyle = '#f2f0ea'; for (const q of [26, 92, 160, 224]) g.fillRect(X + q, Y + 74, 7, 108); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(X, Y, S, 4); g.fillRect(X, Y, 4, S); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(X + 24, Y + 182, 210, 6);
    } else if (kind === 4) { // общината: отвесни ребра и тесни прозорци
      g.fillStyle = '#d8d1c2'; g.fillRect(X, Y, S, S); glass(X + 74, Y + 24, 124, 178); g.fillStyle = '#8f8a80'; g.fillRect(X + 74, Y + 202, 124, 54); g.fillStyle = '#f7f2e6'; g.fillRect(X, Y, 62, S); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X + 62, Y, 12, S);
    } else if (kind === 5) { // хотелът: еднакви балкони на всяка стая
      g.fillStyle = '#3d3a37'; g.fillRect(X, Y, S, S); glass(X + 40, Y + 30, 176, 140); g.fillStyle = '#f6efe0'; g.fillRect(X, Y, 20, S); g.fillRect(X, Y, S, 16); g.fillStyle = '#e4d9c4'; g.fillRect(X + 20, Y + 158, S - 20, 82); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(X + 20, Y + 16, S - 20, 16); g.fillStyle = '#fffaf0'; g.fillRect(X + 20, Y + 150, S - 20, 10);
    } else {                 // стъклена сграда
      glass(X, Y, S, S); g.fillStyle = 'rgba(200,215,228,.16)'; g.fillRect(X, Y, S, S); g.fillStyle = '#b9c0c6'; for (const q of [0, 84, 170]) g.fillRect(X + q, Y, 6, S); g.fillRect(X, Y + 196, S, 60);
    }
  }
  return tex(c);
}
export function shopTexture() {
  const [c, g] = canvas(1024, 256), r = rng(77), col = ['#7a1f24', '#1f4d3a', '#22324f', '#c9862b', '#4a4a4c', '#80552f'];
  g.fillStyle = '#d9d4ca'; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 6; i++) { const x = i * 170.7; g.fillStyle = '#23272c'; g.fillRect(x + 12, 60, 147, 184); const q = g.createLinearGradient(x, 60, x + 140, 240); q.addColorStop(0, '#7f8d97'); q.addColorStop(0.5, '#37414a'); q.addColorStop(1, '#1b2126'); g.fillStyle = q; g.fillRect(x + 19, 68, i % 2 ? 86 : 134, 150); if (i % 2) g.fillRect(x + 112, 68, 41, 176); g.fillStyle = col[i]; g.beginPath(); g.roundRect(x + 10, 26, 151, 32, 3); g.fill(); if (r() < 0.6) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 10, 58, 151, 10); } }
  return tex(c);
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
