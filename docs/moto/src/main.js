// Главен модул: екрани, камери, цикъл на играта.
import { tr, lang, place } from './lang.js';
import * as THREE from 'three';
import { TRACKS, buildTrack, at, heightAt, toWorld, outline } from './tracks.js';
import { World } from './world.js';
import { BikeModel, NUMBERS, loadModels } from './bike3d.js';
import { loadAds } from './textures.js';
import { loadCathedral } from './city.js';
import { Effects } from './effects.js';
import { View } from './post.js';
import { Hud } from './hud.js';
import { Input } from './input.js';
import { TouchPad, isTouch } from './touch.js';
import { Sound } from './audio.js';
import { Race } from './race.js';
import { ASSIST } from './physics.js';
import { clamp, damp, fmtTime, mod, smooth, wrapAngle } from './util.js';

const $ = id => document.getElementById(id), qs = new URLSearchParams(location.search);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('moto.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('moto.' + k, JSON.stringify(v)); } catch { /* частен режим */ } } };
const QUALITY = {
  low:  { near: 7, shadow: 1024, grass: 0, tufts: 0, crowd: 4, trees: 0.4,  treeLod: 0,   msaa: 0, bloom: false, pr: 1 },
  mid:  { near: 16, shadow: 2048, grass: 70, tufts: 1500, crowd: 2, trees: 0.75, treeLod: 95,  msaa: 2, bloom: true,  pr: 1.25 },
  high: { near: 40, shadow: 4096, grass: 120, tufts: 2600, crowd: 1, trees: 1,    treeLod: 170, msaa: 4, bloom: true,  pr: 2 },
};
const opt = { track: 'cherno', players: 1, laps: 3, ai: 7, level: 'mid', dev0: 'auto', dev1: 'auto', as0: 'normal', as1: 'normal', line: 1, split: 'v', q: 'mid', gas: 0, sens: 'mid', ...(isTouch() ? { q: 'low', dev0: 'touch', dev1: 'touch' } : {}), ...store.get('opt', {}) };
const phone = isTouch(); document.documentElement.classList.toggle('phone', phone);

const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance', stencil: false });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false;
const input = new Input(), sound = new Sound(), models = [];
let world, track, race, fx, views = [], huds = [], mode = 'load', scale = 1, tv = null, time = 0, focus = 0;
const tracks = {}; const getTrack = id => tracks[id] ||= buildTrack(TRACKS.find(t => t.id === id));
const two = () => opt.players === 2, devs = () => [opt.dev0, opt.dev1];

// ── Меню ─────────────────────────────────────────────────────────────
const touchDev = d => d === 'touch' || d === 'tilt';
const AS = [['full', 'Пълна'], ['normal', 'Стандартна'], ['off', 'Без']], DEV = [['auto', 'Авто'], ['wasd', 'WASD'], ['arrows', 'Стрелки'], ['pad0', 'Пад 1'], ['pad1', 'Пад 2']];
const devList = i => phone ? [['touch', 'Копчета'], ...(i ? [] : [['tilt', 'Жироскоп']]), ['auto', 'Джойпад']] : DEV;
const rows = () => [
  { k: 'track', t: 'Писта', o: TRACKS.map(t => [t.id, t.name]), cls: 'tracks' },
  { k: 'players', t: 'Играчи', o: [[1, 'Един'], [2, 'Двама']] },
  { k: 'ai', t: 'Съперници', o: [[0, 'Без'], [3, '3'], [7, '7'], [10, '10']] },
  { k: 'level', t: 'Ниво', o: [['easy', 'Лесно'], ['mid', 'Средно'], ['hard', 'Трудно']], off: !opt.ai },
  { k: 'laps', t: 'Обиколки', o: [[1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10']] },
  { k: 'dev0', t: two() ? 'Управление 1' : 'Управление', o: devList(0), off: !phone }, { k: 'dev1', t: 'Управление 2', o: devList(1), off: !phone || !two() },
  { k: 'gas', t: 'Газ', o: [[0, 'С копче'], [1, 'Автоматичен']], off: !phone || !touchDev(opt.dev0) && !(two() && touchDev(opt.dev1)) }, { k: 'sens', t: 'Чувствителност', o: [['low', 'Ниска'], ['mid', 'Средна'], ['high', 'Висока']], off: opt.dev0 !== 'tilt' },
  { k: 'as0', t: two() ? 'Помощ, играч 1' : 'Помощ', o: AS }, { k: 'as1', t: 'Помощ, играч 2', o: AS, off: !two() },
  { k: 'dev0', t: two() ? 'Управление 1' : 'Управление', o: DEV, off: phone }, { k: 'dev1', t: 'Управление 2', o: DEV, off: phone || !two() },
  { k: 'split', t: 'Екран', o: [['v', 'Ляво и дясно'], ['h', 'Горе и долу']], off: !two() },
  { k: 'line', t: 'Идеална линия', o: [[1, 'Показвай'], [0, 'Скрий']] },
  { k: 'q', t: 'Графика', o: [['low', 'Бърза'], ['mid', 'Средна'], ['high', 'Висока']] },
].map(r => ({ ...r, t: tr(r.t), o: r.o.map(([v, n]) => [v, tr(n)]) })).filter(r => !r.off).sort((a, b) => phone ? rank(a) - rank(b) : 0);
const rank = r => ['track', 'dev0', 'gas', 'sens', 'players', 'dev1'].indexOf(r.k) + 1 || 99;
const outlines = {};
function trackCard(id) {
  const def = TRACKS.find(t => t.id === id), O = outlines[id] ||= outline(def), p = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, Y] of O.p) { const y = -Y; p.push(x.toFixed(0) + ',' + y.toFixed(0)); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const rec = store.get('rec', {})[id];
  return `<svg viewBox="${x0 - 30} ${y0 - 30} ${x1 - x0 + 60} ${y1 - y0 + 60}" aria-hidden="true"><polygon points="${p.join(' ')}"/></svg><b>${def.name}</b><small>${(O.len / 1000).toFixed(2).replace('.', lang === 'bg' ? ',' : '.')} ${tr('км')}${rec ? `<br>${tr('Рекорд')} ` + fmtTime(rec) : ''}</small>`;
}
function drawMenu() {
  const R = rows(); focus = clamp(focus, 0, R.length);
  $('rows').innerHTML = R.map((r, i) => `<div class="row ${r.cls || ''} ${i === focus ? 'on' : ''}" role="group" aria-label="${r.t}"><span>${r.t}</span><div class="opts">${r.o.map(([v, t]) => `<button type="button" data-k="${r.k}" data-v="${v}" aria-pressed="${String(opt[r.k]) === String(v)}">${r.k === 'track' ? trackCard(v) : t}</button>`).join('')}</div>${r.k === 'track' ? `<p class="tsub">${TRACKS.find(t => t.id === opt.track).sub}</p>` : ''}</div>`).join('');
  $('go').classList.toggle('on', focus === R.length);
}
function setOpt(k, v) {
  const r = rows().find(q => q.k === k), old = opt[k]; if (!r) return; opt[k] = r.o.find(q => String(q[0]) === String(v))[0]; if (old === opt[k]) return;
  if (k === 'dev0' && opt.dev0 !== 'auto' && opt.dev0 !== 'touch' && opt.dev0 === opt.dev1) opt.dev1 = 'auto'; if (k === 'dev1' && opt.dev1 !== 'auto' && opt.dev1 !== 'touch' && opt.dev0 === opt.dev1) opt.dev0 = 'auto';
  store.set('opt', opt); drawMenu(); if (k === 'dev0') { note = ''; if (opt.dev0 === 'tilt') useTilt(); }
  if (k === 'track' || k === 'q') { clearTimeout(setOpt.t); setOpt.t = setTimeout(() => mode === 'menu' && loadWorld().then(attract), 350); }
}
$('rows').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; focus = rows().findIndex(r => r.k === b.dataset.k); drawMenu(); setOpt(b.dataset.k, b.dataset.v); $('rows').querySelector(`[data-k="${b.dataset.k}"][data-v="${opt[b.dataset.k]}"]`)?.focus({ preventScroll: true }); });
$('go').addEventListener('click', () => startRace());
$('keyrows').innerHTML = [['Газ', 'W', '↑', 'RT или A'], ['Спирачка', 'S', '↓', 'LT или B'], ['Завой', 'A и D', '← и →', 'Ляв стик'], ['Камера', 'C', '/', 'Y'], ['Поглед назад', 'Q', 'Десен Shift', 'LB'], ['Пауза', 'Esc', 'Esc', 'Start']].map(r => '<tr>' + r.map((c, i) => `<${i ? 'td' : 'th'}>${tr(c)}</${i ? 'td' : 'th'}>`).join('') + '</tr>').join('');
// Жироскоп: иска разрешение; ако няма данни, връщаме копчетата и казваме защо
let note = '';
const perms = phone && window.claude?.use ? window.claude.use('permissions').catch(() => null) : null;   // отрано, за да не губим докосването при iOS
async function useTilt() {
  let ok = false;
  try { const P = await Promise.race([perms, new Promise(r => setTimeout(r, 1500))]); if (P && !input.tilt.live) await P.request(['motion']); } catch { /* извън claude.ai или отказано */ }
  ok = await input.tilt.enable(); if (opt.dev0 !== 'tilt') return ok;
  if (!ok) { opt.dev0 = 'touch'; store.set('opt', opt); note = window.isSecureContext ? 'Жироскопът не е достъпен тук. Отвори играта в браузъра на телефона и разреши достъп до движението. Дотогава са включени копчетата.' : 'Жироскопът работи само през https. Включени са копчетата.'; if (mode === 'menu') drawMenu(); }
  return ok;
}
function padText() { if (phone && opt.dev0 !== 'auto') { const s = tr(note || (opt.dev0 === 'tilt' ? 'Дръж телефона легнал и го върти като волан.' : 'Карай с палците. По-удобно е с легнал телефон.')); if ($('pads').textContent !== s) $('pads').textContent = s; return; } const p = input.pads(), n = p.length; const s = tr(input.blocked ? 'Тази страница няма достъп до джойпади. Пусни играта локално или карай с клавиатура.' : !n ? 'Няма открит джойпад. Свържи го и натисни копче.' : n > 1 ? 'Открити: джойпад 1 и джойпад 2. Менюто се управлява и с тях.' : 'Открит: джойпад 1. Менюто се управлява и с него.'); if ($('pads').textContent !== s) $('pads').textContent = s; }

function menuEvent(e) {
  const R = rows();
  if (e.a === 'up' || e.a === 'down') { focus = mod(focus + (e.a === 'up' ? -1 : 1), R.length + 1); drawMenu(); (focus === R.length ? $('go') : $('rows').children[focus]).scrollIntoView({ block: 'nearest' }); document.activeElement?.blur?.(); }
  else if (focus < R.length && (e.a === 'left' || e.a === 'right')) { const r = R[focus], i = r.o.findIndex(q => q[0] === opt[r.k]); setOpt(r.k, r.o[mod(i + (e.a === 'left' ? -1 : 1), r.o.length)][0]); }
  else if (e.a === 'ok' && !(e.kb && document.activeElement?.tagName === 'BUTTON' && document.activeElement.click() === undefined)) startRace();
}
function sheetEvent(el, e) {
  const B = [...el.querySelectorAll('button')]; let i = B.findIndex(b => b.classList.contains('on')); if (i < 0) i = 0;
  if (e.a === 'left' || e.a === 'up') i = mod(i - 1, B.length); if (e.a === 'right' || e.a === 'down') i = mod(i + 1, B.length); B.forEach((b, j) => b.classList.toggle('on', j === i)); if (e.a === 'ok') B[i].click();
}
document.addEventListener('click', e => { const d = e.target.closest?.('[data-do]')?.dataset.do; if (d === 'resume') pause(false); if (d === 'restart') startRace(); if (d === 'menu') toMenu(); });
addEventListener('pointerdown', () => sound.start()); addEventListener('keydown', () => sound.start());

// ── Свят и състезание ────────────────────────────────────────────────
const nextFrame = () => new Promise(r => { let d = false; const f = () => { if (!d) { d = true; r(); } }; requestAnimationFrame(() => requestAnimationFrame(f)); setTimeout(f, 250); });
let loading = null;
async function loadWorld() {
  const key = opt.track + opt.q; if (world?.key === key) return; if (loading) await loading; if (world?.key === key) return;
  return loading = (async () => {
    const was = mode; mode = 'load'; $('load').lastElementChild.textContent = tr('Подготвям „{0}“…', TRACKS.find(t => t.id === opt.track).name); $('load').hidden = false; try { await Promise.all([nextFrame(), loadModels(), loadAds(), opt.track === 'varna' && loadCathedral()]); } catch (e) { $('load').lastElementChild.textContent = tr('Моделите не се заредиха. Провери връзката и презареди страницата.'); throw e; }
    track = getTrack(opt.track); if (world) { fx.dispose(); models.forEach(m => m.root.removeFromParent()); world.dispose(); } views.forEach(v => v.dispose()); views = [];
    world = new World(renderer, track, QUALITY[opt.q]); world.key = key; fx = new Effects(world); $('load').hidden = true; mode = was === 'load' ? 'menu' : was; scale = 1; loading = null;
  })();
}
function setRace(r) { race = r; while (models.length < r.bikes.length) models.push(new BikeModel(models.length)); models.forEach((m, i) => i < r.bikes.length ? world.scene.add(m.root) : m.root.removeFromParent()); fx.prev.clear(); }
function attract() {
  const r = new Race(track, { humans: 0, ai: 8, laps: 999, level: 'mid' }); r.phase = 'race'; r.bikes.forEach((b, i) => { const s = 40 - i * 9; b.place(mod(s, track.len), track.line[Math.floor(mod(s, track.len) / track.ds)] * 0.6 + (i % 2 ? 1.6 : -1.6), 52); b.dist = s; b.driver.skill = 0.9 - i * 0.004; });
  setRace(r); setupViews(1); tv = null; world.setLights(0); mode = 'menu'; $('menu').hidden = false;
}
function setupViews(n) {
  views.forEach(v => v.dispose()); huds.forEach(h => h.dispose()); huds = [];
  views = Array.from({ length: n }, (_, i) => { const cam = new THREE.PerspectiveCamera(60, 1, 0.12, 6000), v = new View(renderer, world.scene, cam, QUALITY[opt.q]); v.kind = store.get('cam' + i, 0); v.yaw = null; v.fov = 60; v.roll = 0; v.bump = 0; return v; }); layout();
}
function layout() {
  const W = innerWidth, H = innerHeight, G = 8; renderer.setPixelRatio(1); const pr = Math.min(devicePixelRatio || 1, phone ? Math.max(1.5, QUALITY[opt.q].pr) : QUALITY[opt.q].pr); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); layout.pr = pr;
  const s = $('split'); s.hidden = views.length < 2;
  views.forEach((v, i) => { v.r4 = views.length < 2 ? [0, 0, W, H] : opt.split === 'v' ? [i * (W + G) / 2, 0, (W - G) / 2, H] : [0, i * (H + G) / 2, W, (H - G) / 2]; });
  if (views.length > 1) { s.style.cssText = opt.split === 'v' ? `left:${(W - G) / 2}px;top:0;bottom:0;width:${G}px` : `top:${(H - G) / 2}px;left:0;right:0;height:${G}px;--a:90deg`; }
  // уредите и копчетата стоят извън изреза на камерата и лентата за жестове, а картината е до ръба
  const css = getComputedStyle(document.documentElement), I = k => parseFloat(css.getPropertyValue(k)) || 0, sl = I('--sl'), sr = I('--sr'), sb = I('--sb');
  huds.forEach((h, i) => { const [x, y, w, hh] = views[i].r4, a = Math.max(x, sl), b = Math.min(x + w, W - sr); h.place(a, y, b - a, Math.min(y + hh, H - sb) - y); });
}
addEventListener('resize', layout);

// Цял екран, легнало положение и без заспиване на екрана, където телефонът го позволява
function goPhone() { if (!phone) return; try { document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* iOS */ } try { navigator.wakeLock?.request('screen').catch(() => {}); } catch { /* няма */ } }
async function startRace() {
  if (mode === 'load' || startRace.busy) return; sound.start(); goPhone(); if (opt.dev0 === 'tilt' && !input.tilt.live) { startRace.busy = true; try { await useTilt(); } finally { startRace.busy = false; } if (mode === 'load') return; }
  clearTimeout(setOpt.t); $('menu').hidden = $('result').hidden = $('pause').hidden = true; await loadWorld();
  const n = opt.players; setRace(new Race(track, { humans: n, ai: opt.ai, laps: opt.laps, level: opt.level, assists: [ASSIST[opt.as0], ASSIST[opt.as1]], names: n === 2 ? [tr('Играч 1'), tr('Играч 2')] : [tr('Ти')] }));
  setupViews(n); huds = views.map((v, i) => new Hud($('huds'), i)); input.touch.forEach(t => t?.dispose()); input.autogas = !!opt.gas; input.sens = opt.sens;
  input.touch = huds.map((h, i) => touchDev(devs()[i]) ? new TouchPad(h, i, devs()[i], !!opt.gas, (a, player) => handle([{ a, player }])) : null); layout(); $('huds').hidden = false; fx.line.visible = !!opt.line; world.setLights(0); mode = 'race'; input.hits.length = 0; document.activeElement?.blur?.();
  huds.forEach((h, i) => h.say(note && !i ? tr('Копчета вместо жироскоп') : track.def.name, note && !i ? tr('Жироскопът не е достъпен тук') : n === 2 ? tr('Играч ' + (i + 1)) : '', 2.5)); note = '';
}
function pause(p) { if (p && mode === 'race') { mode = 'pause'; input.touch.forEach(t => t?.reset()); $('pause').hidden = false; sheetEvent($('pause'), {}); } else if (!p && mode === 'pause') { mode = 'race'; $('pause').hidden = true; document.activeElement?.blur?.(); } }
async function toMenu() { input.touch.forEach(t => t?.dispose()); input.touch = []; $('pause').hidden = $('result').hidden = true; $('huds').hidden = true; $('split').hidden = true; await loadWorld(); drawMenu(); attract(); }
document.addEventListener('visibilitychange', () => document.hidden && !qs.has('test') && pause(true)); addEventListener('blur', () => { if (!qs.has('test')) pause(true); });

function showResults() {
  const R = race.results(), H = race.bikes.filter(b => b.human), w = H.slice().sort((a, b) => a.pos - b.pos)[0];
  $('rtitle').textContent = race.solo ? tr('Край на тренировката') : H.length > 1 ? (w.pos === 1 ? tr('Победи {0}', w.name) : tr('{0} е по-напред', w.name)) : w.pos === 1 ? tr('Победа!') : place(w.pos);
  const t = $('rtable'); t.innerHTML = '<thead><tr>' + ['№', 'Пилот', 'Време', 'Най-добра обиколка'].map(h => `<th>${tr(h)}</th>`).join('') + '</tr></thead>'; const tb = t.createTBody(), t0 = R[0].time;
  R.forEach((r, i) => { const row = tb.insertRow(); if (r.b.human) row.className = 'me'; for (const c of [i + 1, `${r.b.name}  (${NUMBERS[r.b.id]})`, i ? `+${(r.time - t0).toFixed(3)}${r.est ? ' *' : ''}` : fmtTime(r.time), fmtTime(r.best)]) row.insertCell().textContent = c; });
  const best = Math.min(...H.map(b => b.best ?? 1e9)), rec = store.get('rec', {}), fresh = best < 1e9 && (!rec[track.def.id] || best < rec[track.def.id]);
  if (fresh) { rec[track.def.id] = best; store.set('rec', rec); }
  $('rnote').textContent = [fresh ? tr('Нов рекорд на пистата: {0}.', fmtTime(best)) : rec[track.def.id] ? tr('Рекорд на пистата: {0}.', fmtTime(rec[track.def.id])) : '', tr('Максимална скорост: {0}.', H.map(b => (H.length > 1 ? b.name + ' ' : '') + Math.round(b.top * 3.6) + ' ' + tr('км/ч')).join(', ')), R.some(r => r.est) ? tr('* Изчислено време.') : ''].filter(Boolean).join(' ');
  $('result').hidden = false; mode = 'result'; sheetEvent($('result'), {});
}

// ── Камери ───────────────────────────────────────────────────────────
const CAMS = [{ d: 4.3, h: 1.62, ah: 0.95, roll: 0.3 }, { d: 6.6, h: 2.5, ah: 1.0, roll: 0.12 }, { on: true }, { d: 2.9, h: 1.15, ah: 0.85, roll: 0.42 }];
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1);
function chase(v, b, m, back, dt) {
  const K = CAMS[v.kind], c = v.cam, asp = v.r4[2] / v.r4[3], crash = b.state === 'crash';
  if (v.yaw == null) { v.yaw = b.h; v.lean = 0; v.y = b.y; v.dist = K.d || 4; }
  if (crash) { v.crashed = true; } else { if (v.crashed && b.crashT === 0) { v.yaw = b.h; v.y = b.y; v.crashed = false; } v.yaw += wrapAngle(b.h - v.yaw) * (1 - Math.exp(-(K.on ? 40 : 7.5) * dt)); }
  v.lean = damp(v.lean, crash ? 0 : b.lean, 9, dt); v.y = damp(v.y, b.y, 14, dt); const spd = smooth(10, 95, b.v), sh = b.shake * 0.02 + b.hit * 0.05, jx = (Math.random() - 0.5) * sh, jy = (Math.random() - 0.5) * sh;
  let f = 56 + spd * 19 + b.draft * 2; if (K.on) f += 6; if (asp < 1.25) f += (1.25 - asp) * 17;
  const yaw = v.yaw + (back ? Math.PI : 0), sx = Math.sin(yaw), cz = Math.cos(yaw);
  if (K.on && !crash) {
    const p = _v.set(b.lean * 0.05, 1.255, 0.08).applyEuler(m.root.rotation).add(m.root.position); c.position.copy(p); c.position.x += jx; c.position.y += jy;
    const la = b.lean * 0.16, py = -0.10 - Math.atan(track.slope[b.proj.i]) * -1; c.up.set(0, 1, 0); _w.set(p.x + Math.sin(yaw + la) * 10, p.y + py * 10 - 0.2, p.z + Math.cos(yaw + la) * 10); c.lookAt(_w); c.rotateZ(b.lean * 0.78 * (back ? -1 : 1)); m.head.visible = m.torso.visible = back;
  } else {
    const L = K.on ? CAMS[0] : K; v.dist = damp(v.dist, L.d + spd * 0.55 - b.brk * 0.35, 4, dt); const side = b.lean * -0.35 * (back ? -1 : 1);
    c.position.set(b.x - sx * v.dist + cz * side + jx, v.y + L.h + jy + (crash ? 0.7 : 0), b.z - cz * v.dist - sx * side); const gy = b.y - 0.1; if (c.position.y < gy + 0.5) c.position.y = gy + 0.5;
    const s = track.slope[b.proj.i] * (back ? -1 : 1); c.position.y -= s * v.dist * 0.55; c.up.set(0, 1, 0); c.lookAt(b.x + sx * 5 , v.y + L.ah + s * 5, b.z + cz * 5); c.rotateZ(v.lean * L.roll * (back ? -1 : 1));
  }
  v.fov = damp(v.fov, f, 5, dt); c.fov = v.fov; c.aspect = asp; c.updateProjectionMatrix(); c.updateMatrixWorld();
  return _w.set(b.x + sx * 24, b.y, b.z + cz * 24);
}
// Телевизионни камери край пистата (меню и след финала)
function tvCam(v, b, dt) {
  const T = track; let gap = tv ? tv.s - b.s : 0; if (gap > T.len / 2) gap -= T.len; if (gap < -T.len / 2) gap += T.len;
  if (!tv || gap < -34 || Math.abs(gap) > 170) { const s = mod(b.s + 75 + Math.random() * 30, T.len), i = Math.floor(s / T.ds) % T.n, k = T.k[(i + 10) % T.n], side = Math.abs(k) > 0.004 ? (Math.random() < 0.6 ? Math.sign(k) : -Math.sign(k)) : Math.random() < 0.5 ? 1 : -1, ext = side > 0 ? T.extL[i] : T.extR[i], hi = Math.random() < 0.3, d = side * (hi ? ext - 2.4 : Math.min(9.6, ext - 2.4)), p = toWorld(T, s, d); tv = { s, x: p.x, y: heightAt(T, s, d) + (hi ? 4.2 : 0.75 + Math.random() * 0.8), z: p.z, f: 40 }; }
  const c = v.cam, D = Math.hypot(b.x - tv.x, b.z - tv.z); c.position.set(tv.x, tv.y, tv.z); c.up.set(0, 1, 0); const shift = mode === 'menu' && innerWidth > 900 ? 0.24 : 0; c.lookAt(b.x, b.y + 0.75, b.z); c.aspect = v.r4[2] / v.r4[3];
  tv.f = damp(tv.f, clamp(2 * Math.atan(3.4 / Math.max(D, 3)) * 57.3, 9, 58), 6, dt); c.fov = tv.f; if (shift) c.setViewOffset(1, 1, -shift, 0, 1, 1); else c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld(); return _w.set(b.x, b.y, b.z);
}

// ── Цикъл ────────────────────────────────────────────────────────────
let last = performance.now(), slowT = 0, avg = 16;
function handle(events) {
  for (const e of events) {
    if (e.a === 'mute') sound.on = !sound.on; if (e.a === 'full') { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch?.(() => {}); } catch { /* забранено */ } }
    if (e.pad != null) sound.start();
    if (mode === 'menu') menuEvent(e); else if (mode === 'pause') { if (e.a === 'pause' || e.a === 'back') pause(false); else sheetEvent($('pause'), e); } else if (mode === 'result') sheetEvent($('result'), e);
    else if (mode === 'race') { if (e.a === 'pause') pause(true); if (e.a === 'view' && views[e.player]) { const v = views[e.player]; v.kind = (v.kind + 1) % CAMS.length; store.set('cam' + e.player, v.kind); } }
  }
}
function raceEvents() {
  for (const e of race.events.splice(0)) {
    if (mode === 'menu') continue; const i = e.bike ? race.bikes.indexOf(e.bike) : -1, h = e.bike?.human ? huds[i] : null;
    if (e.type === 'light') { world.setLights(e.n); sound.beep(440); } if (e.type === 'go') { world.setLights(0); sound.beep(880, 0.6); huds.forEach(q => q.say(tr('Старт!'), '', 1.2)); }
    if (e.type === 'lap' && h) { h.say(fmtTime(e.lap), e.rec ? tr('Най-добра обиколка') : '', 2.6); if (e.bike.laps.length === race.laps - 1) h.set(h.ms, tr('Последна обиколка')); }
    if (e.type === 'finish' && h) h.say(race.solo ? tr('Финал') : place(e.bike.pos), fmtTime(e.lap), 6); if (e.type === 'crash' && h) { h.say(tr('Падане'), e.bike.crashWhy, 2); input.rumble(i, devs()[i], two(), 1, 1, 500); if (input.touch[i]) navigator.vibrate?.(250); }
  }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = now - last, dt = Math.min(raw / 1000, 0.1); last = now; handle(input.events(devs(), two())); if (mode === 'load' || !race) return; if (mode === 'menu') padText(); step(dt);
  // Динамична резолюция: държим кадрите плавни
  if (raw < 250) avg = avg * 0.95 + raw * 0.05; if ((slowT += dt) > 1.6 && !qs.has('test')) { slowT = 0; if (avg > 21 && scale > 0.5) scale = Math.max(0.5, scale - (avg > 32 ? 0.2 : 0.1)); else if (avg < 13.5 && scale < 1) scale = Math.min(1, scale + 0.1); }
}
function step(dt, draw = true) {
  const run = mode !== 'pause', D = devs(), backs = []; if (!run) dt = 0; time += dt;
  if (mode === 'race') race.bikes.forEach((b, i) => { if (b.human && b.done == null) { backs[i] = input.drive(i, D[i], two(), dt, b.in); const r = b.surf === 'kerb' ? 0.35 : b.surf === 'grass' || b.surf === 'gravel' ? 0.6 : 0; b.rt = (b.rt || 0) - dt; if (b.rt <= 0 && b.v > 5 && (r || b.skid > 0.25)) { b.rt = 0.12; input.rumble(i, D[i], two(), r, Math.max(r * 0.6, b.skid * 0.7), 130); } } });
  if (run) { race.update(dt); raceEvents(); if (race.finished && mode === 'race' && race.clock - race.endClock > 4.5) showResults(); }
  sound.update(race, mode === 'race' || mode === 'result');
  if (run) race.bikes.forEach((b, i) => models[i].update(b, dt)); if (run) { fx.update(dt, race.bikes); world.update(dt); } fx.line.visible = !!opt.line && mode !== 'menu' && mode !== 'result';
  if (!draw) return; renderer.info.reset();
  views.forEach((v, i) => {
    const b = mode === 'menu' ? race.order[0] : race.bikes[i], [x, y, w, h] = v.r4, tvOn = mode === 'menu' || race.finished || b.done != null; race.bikes.forEach((_, j) => { models[j].head.visible = models[j].torso.visible = true; });
    const f = tvOn ? (views.length > 1 ? orbit(v, b, dt) : tvCam(v, b, dt)) : chase(v, b, models[i], backs[i], dt || 1e-4);
    race.bikes.forEach((o, j) => models[j].lod(o !== b && Math.hypot(o.x - v.cam.position.x, o.z - v.cam.position.z) > QUALITY[opt.q].near));
    fx.pm.uniforms.h.value = h * layout.pr * scale; v.size(w, h, layout.pr * scale); world.prepare(v.cam, f); if (fx.line.visible) fx.aim(b); v.render(world.scene, x, innerHeight - y - h, w, h, { blur: tvOn ? 0 : 0.062 * smooth(22, 92, b.v), exp: world.M.exp, sat: world.M.sat, hit: tvOn ? 0 : b.hit * (b.state === 'crash' ? 1 : 0.3), time });
    huds[i]?.update(race, b, dt);
  });
}
function orbit(v, b, dt) { v.oa = (v.oa ?? b.h + 2.6) + dt * 0.35; const c = v.cam; c.position.set(b.x + Math.sin(v.oa) * 5, b.y + 1.5, b.z + Math.cos(v.oa) * 5); c.up.set(0, 1, 0); c.lookAt(b.x, b.y + 0.7, b.z); c.fov = 52; c.aspect = v.r4[2] / v.r4[3]; c.updateProjectionMatrix(); c.updateMatrixWorld(); return _w.set(b.x, b.y, b.z); }

if (qs.has('q')) opt.q = qs.get('q'); if (qs.has('track')) opt.track = qs.get('track');
if (qs.has('test')) window.game = { opt, step, startRace, toMenu, showResults, input, renderer, get race() { return race; }, get world() { return world; }, get views() { return views; }, get mode() { return mode; }, set tv(v) { tv = v; }, stop() { mode = 'load'; }, at };
drawMenu(); loadWorld().then(() => { attract(); window.gameReady = true; requestAnimationFrame(frame); }).catch(e => { console.error(e); $('load').lastElementChild.textContent = tr('Играта не тръгна: {0}', e.message); });
