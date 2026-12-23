// Обвивка около MuJoCo (официалната WebAssembly версия на Google DeepMind).
// Thin wrapper around the official MuJoCo WebAssembly build.
let modPromise = null;

// В артефакт на claude.ai мрежата е затворена: тогава wasm файлът идва вграден
// (gzip + base64 в vendor/mujoco/mujoco-wasm.js) и се подава директно.
async function embeddedWasm() {
  if (!window.MUJOCO_WASM_GZ_B64 && window.claude) {
    // файлът съществува само във версията за claude.ai (виж tools/build-artifact.py)
    await new Promise(res => { const s = document.createElement('script'); s.src = 'vendor/mujoco/mujoco-wasm.js'; s.onload = s.onerror = res; document.head.appendChild(s); });
  }
  if (!window.MUJOCO_WASM_GZ_B64) return null;
  const bin = Uint8Array.from(atob(window.MUJOCO_WASM_GZ_B64), c => c.charCodeAt(0));
  const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export function loadMujoco() {
  if (!modPromise) modPromise = (async () => {
    const { default: load } = await import('../vendor/mujoco/mujoco.js');
    const wasmBinary = await embeddedWasm();
    return load(wasmBinary ? { wasmBinary } : {});
  })();
  return modPromise;
}

export class Sim {
  constructor(mj, xml) {
    this.mj = mj;
    this.m = mj.MjModel.from_xml_string(xml);
    this.d = new mj.MjData(this.m);
    this.kin = new mj.MjData(this.m);          // отделни данни за собствения модел на робота (кинематика)
    this.dt = this.m.opt.timestep;
    this._ids = new Map();
    this._sens = new Map();
    mj.mj_forward(this.m, this.d);
  }
  id(type, name) {
    const k = type + ':' + name;
    if (!this._ids.has(k)) this._ids.set(k, this.mj.mj_name2id(this.m, this.mj.mjtObj['mjOBJ_' + type].value, name));
    return this._ids.get(k);
  }
  actuator(name) { const i = this.id('ACTUATOR', name); if (i < 0) throw new Error('no actuator ' + name); return i; }
  // Изглед към данните на сензор (живо, без копиране)
  sensor(name) {
    let v = this._sens.get(name);
    if (!v) {
      const i = this.id('SENSOR', name);
      if (i < 0) throw new Error('no sensor ' + name);
      v = [this.m.sensor_adr[i], this.m.sensor_dim[i]];
      this._sens.set(name, v);
    }
    return this.d.sensordata.subarray(v[0], v[0] + v[1]);
  }
  jointQpos(name) { return this.m.jnt_qposadr[this.id('JOINT', name)]; }
  jointDof(name) { return this.m.jnt_dofadr[this.id('JOINT', name)]; }
  step() { this.mj.mj_step(this.m, this.d); }
  reset() { this.mj.mj_resetData(this.m, this.d); this.mj.mj_forward(this.m, this.d); }
  get time() { return this.d.time; }
  bodyPos(name) { const i = this.id('BODY', name); return this.d.xpos.subarray(3 * i, 3 * i + 3); }
  free() { try { this.kin.delete(); this.d.delete(); this.m.delete(); } catch (e) { /* вече освободено */ } }
}
