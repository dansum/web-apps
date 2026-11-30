// Съдържание на менюто: „Роботът“ и „Средата“, и изгледът на паметта на робота.
import { DICT } from './i18n.js';
import { MAT, AIR, G, TIMESTEP } from './materials.js';
import { ROOMS, ROOM } from './world.js';
import { escapeHtml as esc } from './util.js';

// десетична запетая за БГ и DE, точка за EN
const loc = (s, lang) => lang === 'en' ? String(s).replace(/(\d),(\d)/g, '$1.$2') : String(s);
const num = (v, d, lang) => loc(v.toFixed(d).replace('.', ','), lang);
const list = items => `<ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;

// ---------- паметта ----------
export function memoryHtml(snap, lang) {
  const t = DICT[lang];
  const plan = snap.plan.length
    ? `<ol class="plan">${snap.plan.map(p => `<li class="${p.done ? 'done' : ''}"><span aria-hidden="true">${p.done ? '✓' : '○'}</span> ${esc(p.step)}</li>`).join('')}</ol>`
    : `<p class="note">${esc(t.memEmpty)}</p>`;
  return `<dl class="mem">
    <dt>${esc(t.memGoal)}</dt><dd>${snap.goal ? esc(snap.goal) : `<span class="note">${esc(t.memEmpty)}</span>`}</dd>
    ${snap.lastMessage && snap.lastMessage !== snap.goal ? `<dt>${esc(t.memLast)}</dt><dd>${esc(snap.lastMessage)}</dd>` : ''}
    <dt>${esc(t.memPlan)}</dt><dd>${plan}</dd>
    <dt>${esc(t.memProgress)}</dt><dd>${snap.progress ? esc(snap.progress) : `<span class="note">${esc(t.memEmpty)}</span>`}</dd>
    <dt>${esc(t.memNotes)}</dt><dd>${snap.notes ? esc(snap.notes) : `<span class="note">${esc(t.memEmpty)}</span>`}</dd>
    <dt>${esc(t.memCount)}</dt><dd>${snap.turns} / ${snap.actions}</dd>
  </dl>`;
}

// ---------- роботът ----------
export function bodyRowsHtml(ctrl) {
  const flat = [];
  for (const [k, v] of Object.entries(ctrl.proprio())) {
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k2, v2] of Object.entries(v)) flat.push([k + ' · ' + k2, v2]);
    else flat.push([k, v]);
  }
  const fmt = v => Array.isArray(v) ? v.join('  ') : typeof v === 'boolean' ? (v ? '✓' : '–') : String(v);
  return flat.map(([k, v]) => `<tr><th>${esc(k.replace(/_/g, ' '))}</th><td>${esc(fmt(v))}</td></tr>`).join('');
}

export function robotHtml(app, lang, camUrls) {
  const t = DICT[lang], r = app.active, def = r.def, info = def.info || {};
  const cams = def.cameras.map((c, i) => `<figure class="cam">
      ${camUrls && camUrls[i] ? `<img src="${camUrls[i]}" alt="${esc(c.label[lang])}" width="320" height="240">` : ''}
      <figcaption><b>${esc(c.label[lang])}</b> · ${c.fovy}° · 640 × 480<br>${esc(c.where ? c.where[lang] : '')}</figcaption></figure>`).join('');
  return `
    <p class="lead">${esc(def.about[lang])}</p>
    <h3>${esc(t.infoMove)}</h3>${list(info.move ? info.move[lang] : [])}
    <h3>${esc(t.infoCams)}</h3><div class="cams">${cams}</div>
    <p class="note">${esc(t.infoCamsNote)}</p>
    <h3>${esc(t.infoSensors)}</h3>${list(info.sensors ? info.sensors[lang] : [])}
    <h3>${esc(t.infoSpecs)}</h3>
    <table class="kvt">${(info.specs || []).map(([k, v]) => `<tr><th>${esc(k[lang])}</th><td>${esc(loc(v, lang))}</td></tr>`).join('')}</table>
    <h3>${esc(t.infoMemory)}</h3>${list(t.memHow)}
    <h3>${esc(t.infoMemNow)}</h3>
    <div id="memNow">${memoryHtml(app.agent.snapshot(), lang)}</div>
    <h4>${esc(t.infoBody)}</h4>${list(info.body ? info.body[lang] : [])}
    <table class="kvt" id="bodyNow">${bodyRowsHtml(r.ctrl)}</table>`;
}

// ---------- средата ----------
export function envHtml(app, lang) {
  const t = DICT[lang], sim = app.sim, m = sim.m, room = ROOMS[app.scene] || ROOMS.cubes;
  const mass = id => { const b = sim.id('BODY', id); return b < 0 ? 0 : m.body_mass[b]; };
  const size = id => {                       // размер от първата форма на тялото, в cm
    const b = sim.id('BODY', id); if (b < 0) return '';
    const g = m.body_geomadr[b], ty = m.geom_type[g], s = m.geom_size.subarray(3 * g, 3 * g + 3);
    const cm = v => { const x = v * 100; return num(x, Math.abs(x - Math.round(x)) < 0.05 ? 0 : 1, lang); };
    if (id === 'table') return `${cm(2 * s[0])} × ${cm(2 * s[1])} × ${cm(0.40)}`;
    if (id === 'tray') return '16 × 12 × 3';
    if (ty === 2) return `Ø ${cm(2 * s[0])}`;
    if (ty === 5) return `Ø ${cm(2 * s[0])} × ${cm(2 * s[1])}`;
    if (ty === 6) return `${cm(2 * s[0])} × ${cm(2 * s[1])} × ${cm(2 * s[2])}`;
    return '';
  };
  const objRows = room.objects.map(o => {
    const ms = o.ids.map(mass), lo = Math.min(...ms), hi = Math.max(...ms);
    const sizes = [...new Set(o.ids.map(size))];
    const kg = lo === hi ? num(lo, lo < 1 ? 3 : 1, lang) : `${num(lo, 2, lang)}–${num(hi, 2, lang)}`;
    return `<tr><td>${esc(o.name[lang])}</td><td class="n">${o.ids.length}</td><td class="n">${esc(sizes.length > 1 ? sizes.join('; ') : sizes[0])}</td><td class="n">${kg}</td><td>${esc(MAT[o.mat].name[lang])}</td></tr>`;
  }).join('');
  const surf = [['oak', t.envFloor], ['wall', t.envWalls], ['mdf', t.envTableTop]];
  const surfRows = surf.map(([k, label]) => { const s = MAT[k]; return `<tr><td>${esc(label)}</td><td>${esc(s.name[lang])}</td><td class="n">${num(s.mu, 2, lang)} (${num(s.range[0], 2, lang)}–${num(s.range[1], 2, lang)})</td></tr>`; }).join('');
  const touch = [['rubber', t.envRubber], ['beech', t.envWood], ['cardboard', t.envCard], ['tennis', t.envBall]].map(([k, label]) => `<tr><td>${esc(label)}</td><td class="n">${num(MAT[k].mu, 2, lang)}</td></tr>`).join('');
  return `
    <p class="lead">${esc(room.text[lang])}</p>
    ${room.structures.length ? `<h3>${esc(t.envStructures)}</h3>${list(room.structures.map(x => x[lang]))}` : ''}
    <h3>${esc(t.envPhys)}</h3>
    <table class="kvt">
      <tr><th>${esc(t.envRoom)}</th><td>${num(2 * ROOM.hx, 0, lang)} × ${num(2 * ROOM.hy, 0, lang)} m · ${esc(t.envWallH)} ${num(ROOM.wallH * 100, 0, lang)} cm</td></tr>
      <tr><th>${esc(t.physGravity)}</th><td>${num(G, 5, lang)} m/s²</td></tr>
      <tr><th>${esc(t.envTemp)}</th><td>20 °C · 101,325 kPa</td></tr>
      <tr><th>${esc(t.physAir)}</th><td>${num(AIR.density, 3, lang)} kg/m³ · ${loc('1,81', lang)}·10⁻⁵ Pa·s</td></tr>
      <tr><th>${esc(t.envHumidity)}</th><td>${esc(t.envHumidityV)}</td></tr>
      <tr><th>${esc(t.envRough)}</th><td>${esc(t.envRoughV)}</td></tr>
      <tr><th>${esc(t.envLight)}</th><td>${esc(t.envLightV)}</td></tr>
      <tr><th>${esc(t.physStep)}</th><td>${num(TIMESTEP * 1000, 0, lang)} ms</td></tr>
    </table>
    <h3>${esc(t.envSurfaces)}</h3>
    <div class="scroll"><table class="mats"><tr><th>${esc(t.envSurface)}</th><th>${esc(t.matName)}</th><th>${esc(t.matMu)}</th></tr>${surfRows}</table></div>
    <p class="note">${esc(t.envRule)}</p>
    <div class="scroll"><table class="mats"><tr><th>${esc(t.envOn)}</th><th>μ</th></tr>${touch}</table></div>
    <h3>${esc(t.envObjects)}</h3>
    <div class="scroll"><table class="mats"><tr><th>${esc(t.envObject)}</th><th>${esc(t.envCountH)}</th><th>${esc(t.envSizeH)}</th><th>${esc(t.envMassH)}</th><th>${esc(t.matName)}</th></tr>${objRows}</table></div>
    <p class="note">${esc(t.envObjNote)}</p>`;
}
