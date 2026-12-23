// Робо-лаборатория: зареждане, цикъл на физиката, интерфейс.
import { loadMujoco, Sim } from './sim.js';
import { buildXML, ROOMS, ROOM_IDS } from './world.js';
import { ROBOTS } from './robots/index.js';
import { Renderer, Orbit } from './render.js';
import { Manual } from './control/manual.js';
import { Agent } from './control/agent.js';
import { ClaudeSeat, ApiModel } from './control/providers.js';
import { DICT, pickLang, applyLang } from './i18n.js';
import { MAT } from './materials.js';
import { store, escapeHtml } from './util.js';
import { robotHtml, envHtml, memoryHtml, bodyRowsHtml } from './info.js';
import { MAX_STEPS } from './control/agent.js';

// Публичният адрес на версията за Claude (артефакт в claude.ai)
const ARTIFACT_URL = 'https://claude.ai/artifact/F5DAdYyFPyKBRVEd3ZeKqQ';
const $ = id => document.getElementById(id);
const IN_ARTIFACT = !!(window.claude && window.claude.use);

const app = {
  lang: pickLang(), t: null,
  sim: null, render: null, orbit: null, manual: new Manual(), agent: null,
  robots: [], active: null,
  running: true, speed: 1, thinking: false, capturing: false,
  camMode: 'orbit', eyeCam: null, tab: store.get('tab', 'manual'),
  scene: ROOM_IDS.includes(store.get('scene', 'cubes')) ? store.get('scene', 'cubes') : 'cubes',
  stepCost: 0.05, rtf: 1
};
window.robolab = app;          // за тестове и отстраняване на грешки

// ---------------- зареждане ----------------
async function boot() {
  setLang(app.lang);
  app.render = new Renderer($('view'), $('eye'));
  app.orbit = new Orbit(app.render.view, $('view'));
  app.agent = new Agent(app);
  bindUI();
  try {
    const mj = await loadMujoco();
    app.mj = mj;
    build();
    $('loading').hidden = true;
  } catch (e) {
    console.error(e);
    const l = $('loading'); l.classList.add('err'); l.textContent = app.t.loadFail + ' (' + (e && e.message || e) + ')';
    return;
  }
  app.claude = new ClaudeSeat();
  app.claude.ready.then(ok => { app.claudeOk = ok; updateAvailability(); });
  resize();
  new ResizeObserver(resize).observe($('stage'));
  requestAnimationFrame(loop);
}

function build() {
  if (app.sim) app.sim.free();
  const list = ROBOTS.map((def, i) => ({ def, prefix: def.id + '/', pose: def.spawn }));
  app.sim = new Sim(app.mj, buildXML(list, { scene: app.scene }));
  app.robots = list.map(r => ({ ...r, ctrl: r.def.create(app.sim, r.prefix, r.pose) }));
  app.render.build(app.sim);
  app.render.clearTrails();
  app.render.showTrails(!!store.get('path', false));
  const want = store.get('robot', 'car');
  setActive(app.robots.find(r => r.def.id === want) || app.robots[0]);
  renderRobotButtons();
}

function resetWorld() {
  stopAgent();
  app.sim.reset();
  app.robots.forEach(r => r.ctrl.reset());
  app.agent.reset();
  app.render.clearTrails();
  $('log').innerHTML = '';
  setStatus('');
  app.render.sync();
  updateMemory();
}

function setActive(r) {
  app.active = r;
  store.set('robot', r.def.id);
  const sel = $('eyeCam');
  sel.innerHTML = r.def.cameras.map(c => `<option value="${r.prefix + c.id}">${escapeHtml(c.label[app.lang])}</option>`).join('');
  app.eyeCam = r.prefix + r.def.cameras[0].id;
  document.querySelectorAll('[data-for]').forEach(el => el.hidden = el.dataset.for !== r.def.id);
  $('keys').textContent = r.def.id === 'car' ? app.t.keysCar : app.t.keysArm;
  $('padKeys').textContent = r.def.id === 'car' ? app.t.padCar : app.t.padArm;
  if (!$('goal').dataset.edited) $('goal').value = r.def.id === 'car' ? app.t.goalCar : app.t.goalArm;
  document.querySelectorAll('#robots button').forEach(b => b.setAttribute('aria-checked', b.dataset.id === r.def.id));
  if (app.agent) { app.agent.reset(); updateMemory(); }
  if ($('infoDlg').open && infoKind === 'robot') openInfo('robot');
}

// ---------------- цикъл ----------------
let last = performance.now(), acc = 0, stepN = 0, frameN = 0, hudT = 0, simT0 = 0, wallT0 = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dtReal = Math.min((now - last) / 1000, 0.1); last = now; frameN++;
  const sim = app.sim;

  // ръчно управление
  const inp = app.manual.read();
  if (inp.pressed.switch) setActive(app.robots[(app.robots.indexOf(app.active) + 1) % app.robots.length]);
  if (inp.pressed.robot0 && app.robots[0]) setActive(app.robots[0]);
  if (inp.pressed.robot1 && app.robots[1]) setActive(app.robots[1]);
  if (inp.pressed.camera) cycleCam();
  if (inp.active && app.agentBusy) stopAgent();
  app.active.ctrl.manual(inp, dtReal);

  // физика
  const frozen = !app.running || (app.thinking && $('pauseThink').checked);
  if (!frozen) {
    acc += dtReal * app.speed;
    const t0 = performance.now(), ctrlEvery = Math.round(0.01 / sim.dt);
    let n = 0;
    while (acc >= sim.dt && performance.now() - t0 < 14) {
      if (stepN % ctrlEvery === 0) for (const r of app.robots) r.ctrl.control(sim.dt * ctrlEvery);
      sim.step(); stepN++; n++; acc -= sim.dt;
    }
    if (acc > 0.1) acc = 0;                      // не можем да догоним: времето тече по-бавно
  }
  // изминат път (истинската позиция; вижда се само в изгледа за хората)
  for (const r of app.robots) app.render.pushTrail(r.def.id, r.ctrl.trailPoint());
  // рендер
  app.render.sync();
  const pose = app.active.ctrl.truePose();
  if (app.camMode === 'follow') app.orbit.follow({ x: pose.x, y: pose.y, z: app.active.def.id === 'arm' ? 0.5 : 0.1 });
  app.orbit.apply();
  const tgt = app.active.def.id === 'arm' ? app.active.ctrl.target : null;
  app.render.showMarker(tgt && app.tab === 'manual' ? app.active.ctrl.toWorld([tgt.x, tgt.y, tgt.z]) : null);
  if (app.camMode === 'robot') app.render.renderMainFromRobot(app.eyeCam);
  else app.render.renderMain();
  if (!app.capturing && app.camMode !== 'robot' && frameN % 2 === 0) app.render.renderEye(app.eyeCam);

  // табло
  if ((hudT += dtReal) > 0.25) {
    const wall = now / 1000;
    if (wallT0) { const r = (sim.time - simT0) / Math.max(1e-3, wall - wallT0); app.rtf += (r - app.rtf) * 0.5; }
    simT0 = sim.time; wallT0 = wall; hudT = 0;
    $('clock').textContent = `t = ${sim.time.toFixed(1)} s`;
    const rt = $('rtf');
    rt.textContent = frozen ? (app.thinking ? app.t.stThink : app.t.pause) : `${(app.rtf).toFixed(2)}× ${app.lang === 'bg' ? 'реално време' : app.lang === 'de' ? 'Echtzeit' : 'real time'}`;
    rt.classList.toggle('warn', !frozen && app.rtf < 0.9 * app.speed);
    updateSensors();
    if (!$('menu').hidden) updatePathLen();
    if ($('infoDlg').open && infoKind === 'robot') { const b = $('bodyNow'); if (b) b.innerHTML = bodyRowsHtml(app.active.ctrl); }
    const pad = app.manual.padName;
    $('padState').textContent = pad ? app.t.gamepadOn + pad.slice(0, 48) : app.t.gamepadOff;
  }
}

app.capture = async robot => {
  app.capturing = true;
  try { return await app.render.capture(robot.def.cameras.map(c => robot.prefix + c.id)); }
  finally { app.capturing = false; }
};

// ---------------- интерфейс ----------------
function setLang(l) {
  app.lang = l; store.set('lang', l);
  app.t = applyLang(l);
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-checked', b.dataset.lang === l));
  renderPhysics();
  if (app.active) setActive(app.active);
  renderRobotButtons(); updateCamLabel(); updatePlay(); renderRooms();
  if (app.agent) updateMemory();
  if (app.sim && $('infoDlg').open && infoKind) openInfo(infoKind);
}

function renderRobotButtons() {
  const box = $('robots');
  box.innerHTML = app.robots.map(r => `<button type="button" role="radio" data-id="${r.def.id}" aria-checked="${app.active === r}">
    <span class="ic" aria-hidden="true">${r.def.icon}</span><span><b>${escapeHtml(r.def.name[app.lang])}</b><small>${escapeHtml(r.def.about[app.lang])}</small></span></button>`).join('');
  box.querySelectorAll('button').forEach(b => b.onclick = () => setActive(app.robots.find(r => r.def.id === b.dataset.id)));
}

function renderPhysics() {
  const t = DICT[app.lang], keys = ['oak', 'beech', 'mdf', 'abs', 'cardboard', 'aluminium', 'rubber', 'steel', 'tennis'];
  const num = (v, d = 2) => app.lang === 'en' ? v.toFixed(d) : v.toFixed(d).replace('.', ',');
  $('mats').innerHTML = `<tr><th>${t.matName}</th><th>${t.matDensity}</th><th>${t.matMu}</th><th>${t.matE}</th></tr>` +
    keys.map(k => { const m = MAT[k]; return `<tr><td>${escapeHtml(m.name[app.lang])}</td><td class="n">${m.density ? m.density + ' kg/m³' : '–'}</td><td class="n">${num(m.mu)} (${num(m.range[0])}–${num(m.range[1])})</td><td class="n">${num(m.cor)}</td></tr>`; }).join('');
  $('srcList').innerHTML = keys.map(k => `<li><b>${escapeHtml(MAT[k].name[app.lang])}:</b> ${escapeHtml(MAT[k].src)}</li>`).join('');
  $('limList').innerHTML = t.limitList.map(s => `<li>${escapeHtml(s)}</li>`).join('');
}

function updateSensors() {
  if (!app.active) return;
  const rows = [];
  const num = v => (Math.abs(v) >= 100 ? v.toFixed(1) : v.toFixed(Number.isInteger(v) ? 0 : 3));
  const fmt = v => typeof v === 'number' ? num(v) : Array.isArray(v) ? v.map(x => typeof x === 'number' ? x.toFixed(1) : x).join('  ') : typeof v === 'boolean' ? (v ? '✓' : '–') : String(v);
  const add = (k, v) => rows.push(`<tr><td>${escapeHtml(k.replace(/_/g, ' '))}</td><td>${escapeHtml(fmt(v))}</td></tr>`);
  for (const [k, v] of Object.entries(app.active.ctrl.proprio())) {
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k2, v2] of Object.entries(v)) add(k + ' · ' + k2, v2);
    else add(k, v);
  }
  $('sens').innerHTML = rows.join('');
}

const CAMS = ['orbit', 'follow', 'robot'];
function cycleCam() { app.camMode = CAMS[(CAMS.indexOf(app.camMode) + 1) % CAMS.length]; updateCamLabel(); }
function updateCamLabel() {
  const k = { orbit: 'camOrbit', follow: 'camFollow', robot: 'camRobot' }[app.camMode];
  $('camLabel').textContent = app.t[k]; $('camBtn').setAttribute('aria-label', app.t[k]);
  $('eyeBox').classList.toggle('hide', app.camMode === 'robot');
}
function updatePlay() {
  $('playLabel').textContent = app.running ? app.t.pause : app.t.play;
  $('icPause').hidden = !app.running; $('icPlay').hidden = app.running;
}

function selectTab(name) {
  app.tab = name; store.set('tab', name);
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === name));
  document.querySelectorAll('.tab').forEach(p => p.classList.toggle('on', p.id === 'tab-' + name));
  $('agentBox').hidden = !(name === 'claude' || name === 'api');
  updateAvailability();
}

function updateAvailability() {
  const claudeOk = !!app.claudeOk;
  $('claudeOff').hidden = claudeOk || IN_ARTIFACT;
  $('claudeLink').href = ARTIFACT_URL;
  $('apiOff').hidden = !IN_ARTIFACT;
  const can = app.tab === 'claude' ? claudeOk : app.tab === 'api' ? !IN_ARTIFACT : false;
  $('turnBtn').disabled = !can || !!app.agentBusy;
}

// --- настройки на API ---
const API_DEFAULTS = {
  anthropic: { url: 'https://api.anthropic.com', model: 'claude-opus-5-5' },
  openai: { url: 'https://api.openai.com/v1', model: '' }
};
function loadApi() {
  const c = store.get('api', { format: 'anthropic' });
  $('apiFormat').value = c.format || 'anthropic';
  $('apiUrl').value = c.url || ''; $('apiModel').value = c.model || '';
  $('apiKey').value = store.get('apiKey', '');
  $('apiRemember').checked = !!store.get('apiKey', '');
  apiPlaceholders();
}
function apiPlaceholders() { const d = API_DEFAULTS[$('apiFormat').value]; $('apiUrl').placeholder = d.url; $('apiModel').placeholder = d.model || 'gpt-…, gemini-…, llava…'; }
function saveApi() {
  store.set('api', { format: $('apiFormat').value, url: $('apiUrl').value.trim(), model: $('apiModel').value.trim() });
  if ($('apiRemember').checked) store.set('apiKey', $('apiKey').value); else store.del('apiKey');
}

// --- агент ---
let ctl = null;
function setStatus(s, err) { const el = $('agentStatus'); el.textContent = s; el.classList.toggle('err', !!err); const c = $('agentChip'); c.hidden = !s || !app.agentBusy; c.textContent = s; }
function stopAgent() { if (ctl) ctl.abort(); app.robots.forEach(r => r.ctrl.cancel && r.ctrl.cancel('stop')); }

function turnCard(n, res) {
  const div = document.createElement('div'); div.className = 'turn';
  const r = res.reply;
  const imgs = res.images.map(b => `<img alt="" src="${URL.createObjectURL(b)}">`).join('');
  div.innerHTML = `<h3>${app.t.turn} ${n}</h3><div class="imgs">${imgs}</div>` +
    `<p><b>${app.t.sees}:</b> ${escapeHtml(r.see || '–')}</p><p><b>${app.t.thinks}:</b> ${escapeHtml(r.think || '–')}</p>` +
    `<ol>${res.results.map(x => `<li><code>${escapeHtml(JSON.stringify(x.action))}</code><br><span class="res">${escapeHtml(x.result)}</span></li>`).join('')}</ol>`;
  return div;
}

async function runAgent() {
  const provider = app.tab === 'claude' ? app.claude : (saveApi(), new ApiModel({ format: $('apiFormat').value, url: $('apiUrl').value.trim(), model: $('apiModel').value.trim() || API_DEFAULTS[$('apiFormat').value].model, key: $('apiKey').value.trim() }));
  const n = +$('nTurns').value || 1;
  ctl = new AbortController();
  app.agentBusy = true; $('turnBtn').disabled = true; $('stopBtn').disabled = false;
  if (!app.running) { app.running = true; updatePlay(); }
  try {
    for (let i = 0; i < n && !ctl.signal.aborted; i++) {
      const res = await app.agent.turn(provider, $('goal').value.trim(), {
        signal: ctl.signal, lang: app.lang, tier: $('tier').value, maxSteps: +$('nSteps').value || 5,
        onStatus: s => setStatus({ look: app.t.stLook, think: app.t.stThink, act: app.t.stAct }[s])
      });
      $('log').prepend(turnCard(app.agent.turnNo, res));
      updateMemory();
      if (res.done) { setStatus(app.t.stGoal); break; }
      setStatus(app.t.stDone);
    }
  } catch (e) {
    if (e && (e.code === 'cancelled' || e.name === 'AbortError')) setStatus(app.t.stDone);
    else {
      const msg = e.code === 'not_granted' || e.code === 'sampling_disabled' ? app.t.errNotGranted
        : e.code === 'rate_limited' ? app.t.errRate : e.code === 'bad_reply' ? app.t.errBad : app.t.errGeneric + (e.message || e);
      setStatus(msg, true);
      if (e.partial) { const d = document.createElement('div'); d.className = 'turn err'; d.textContent = String(e.partial).slice(0, 800); $('log').prepend(d); }
    }
  } finally {
    app.agentBusy = false; ctl = null; app.thinking = false;
    $('stopBtn').disabled = true; updateAvailability();
    $('agentChip').hidden = true;
  }
}

function bindUI() {
  document.querySelectorAll('.lang button').forEach(b => b.onclick = () => setLang(b.dataset.lang));
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => selectTab(b.dataset.tab));
  $('camBtn').onclick = cycleCam;
  $('playBtn').onclick = () => { app.running = !app.running; updatePlay(); };
  $('resetBtn').onclick = resetWorld;
  $('eyeCam').onchange = e => { app.eyeCam = e.target.value; };
  $('speed').onchange = e => { app.speed = +e.target.value; };
  $('turnBtn').onclick = runAgent;
  $('stopBtn').onclick = stopAgent;
  $('clearLog').onclick = () => { $('log').innerHTML = ''; app.agent.reset(); setStatus(''); updateMemory(); };
  $('goal').addEventListener('input', () => { $('goal').dataset.edited = '1'; });
  ['apiFormat', 'apiUrl', 'apiModel', 'apiRemember'].forEach(id => $(id).addEventListener('change', () => { apiPlaceholders(); saveApi(); }));
  $('apiKey').addEventListener('change', saveApi);
  $('menuBtn').onclick = e => { e.stopPropagation(); toggleMenu(); };
  document.addEventListener('click', e => { if (e.isTrusted && !$('menu').hidden && !e.target.closest('#menu, #menuBtn')) toggleMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menu').hidden) { toggleMenu(false); $('menuBtn').focus(); } });
  $('menu').querySelectorAll('[data-open]').forEach(b => b.onclick = () => { toggleMenu(false); openInfo(b.dataset.open); });
  $('memExport').onclick = exportMemory;
  $('memImportBtn').onclick = () => $('memFile').click();
  $('memFile').onchange = e => { const f = e.target.files && e.target.files[0]; if (f) importMemory(f); e.target.value = ''; };
  $('pathOn').checked = !!store.get('path', false);
  $('pathOn').onchange = e => { store.set('path', e.target.checked); app.render.showTrails(e.target.checked); };
  $('infoClose').onclick = () => $('infoDlg').close();
  $('infoDlg').addEventListener('close', () => { infoKind = null; });
  $('infoDlg').addEventListener('click', e => { if (e.target === $('infoDlg')) $('infoDlg').close(); });
  $('nSteps').value = store.get('steps', 5);
  $('nSteps').addEventListener('change', () => { const v = Math.max(1, Math.min(MAX_STEPS, Math.round(+$('nSteps').value || 5))); $('nSteps').value = v; store.set('steps', v); });
  app.manual.bindJoystick($('joy'));
  app.manual.bindButtons($('manualPad'));
  loadApi();
  selectTab(['manual', 'claude', 'api', 'physics'].includes(app.tab) ? app.tab : 'manual');
  updateCamLabel(); updatePlay();
}

// --- меню: роботът, средата, изминат път ---
let infoKind = null;
function toggleMenu(open) {
  const m = $('menu'), want = open ?? m.hidden;
  m.hidden = !want; $('menuBtn').setAttribute('aria-expanded', want);
  if (want) { updatePathLen(); renderRooms(); $('menuNote').textContent = ''; m.querySelector('button').focus(); }
}
function updatePathLen() {
  const fmt = v => app.lang === 'en' ? v.toFixed(2) : v.toFixed(2).replace('.', ',');
  $('pathLen').textContent = app.robots.map(r => `${r.def.name[app.lang]}: ${fmt(app.render.trailLength(r.def.id))} m`).join(' · ');
}
async function openInfo(kind) {
  infoKind = kind;
  const dlg = $('infoDlg');
  $('infoTitle').textContent = kind === 'robot' ? `${app.active.def.icon} ${app.active.def.name[app.lang]}` : `${app.t.menuEnv}: ${ROOMS[app.scene].name[app.lang]}`;
  if (kind === 'robot') {
    $('infoBody').innerHTML = robotHtml(app, app.lang, null);
    if (!dlg.open) dlg.showModal();
    // снимки от камерите – същите, които получава езиковият модел
    const blobs = await app.capture(app.active);
    if (infoKind === 'robot' && dlg.open) {
      (app._infoUrls || []).forEach(u => URL.revokeObjectURL(u));
      app._infoUrls = blobs.map(b => URL.createObjectURL(b));
      const top = $('infoBody').scrollTop;
      $('infoBody').innerHTML = robotHtml(app, app.lang, app._infoUrls);
      $('infoBody').scrollTop = top;
    }
  } else {
    $('infoBody').innerHTML = envHtml(app, app.lang);
    if (!dlg.open) dlg.showModal();
  }
}
// --- стаи ---
function renderRooms() {
  $('rooms').innerHTML = ROOM_IDS.map(id => `<label class="mi room"><input type="radio" name="room" value="${id}"${id === app.scene ? ' checked' : ''}> <span>${escapeHtml(ROOMS[id].name[app.lang])}</span></label>`).join('');
  $('rooms').querySelectorAll('input').forEach(i => i.onchange = () => setScene(i.value));
}
function setScene(id) {
  if (!ROOMS[id] || id === app.scene) return;
  stopAgent();
  app.scene = id; store.set('scene', id);
  build();
  $('log').innerHTML = ''; setStatus(''); updateMemory();
  $('menuNote').textContent = app.t.roomChanged;
}

// --- износ и внос на паметта ---
async function exportMemory() {
  const r = app.active, d = new Date(), pad = n => String(n).padStart(2, '0');
  const data = {
    format: 'robolab-memory', version: 1, exported: d.toISOString(),
    room: app.scene, robot: r.def.id, simTime: +app.sim.time.toFixed(3),
    memory: app.agent.snapshot(true),
    body: r.ctrl.proprio(),
    path_m: +app.render.trailLength(r.def.id).toFixed(3)
  };
  const text = JSON.stringify(data, null, 2);
  const name = `robolab-${r.def.id}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
  try {
    const dl = IN_ARTIFACT ? await window.claude.use('downloads') : null;   // в claude.ai връзките за изтегляне не работят
    if (dl) await dl.save({ filename: name, data: text });
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }
    $('menuNote').textContent = app.t.memSaved;
  } catch (e) { $('menuNote').textContent = app.t.errGeneric + (e && (e.message || e.code) || e); }
}
async function importMemory(file) {
  try {
    const data = JSON.parse(await file.text());
    if (!data || data.format !== 'robolab-memory' || !data.memory) throw new Error('format');
    const robot = app.robots.find(r => r.def.id === data.robot);
    if (robot && robot !== app.active) setActive(robot);
    app.agent.restore(data.memory);
    updateMemory();
    $('menuNote').textContent = app.t.memLoaded + (data.room && data.room !== app.scene ? ' ' + app.t.memOtherRoom : '');
  } catch (e) { $('menuNote').textContent = app.t.memBad; }
}

function updateMemory() {
  const html = memoryHtml(app.agent.snapshot(), app.lang);
  $('memPanel').innerHTML = html;
  const m = $('memNow'); if (m) m.innerHTML = html;
}

function resize() {
  const s = $('stage').getBoundingClientRect();
  app.render.resize(Math.max(1, s.width), Math.max(1, s.height));
}

boot();
