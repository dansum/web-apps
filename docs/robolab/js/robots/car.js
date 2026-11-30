// Количка с диференциално задвижване: две задвижвани колела и опорна сачма.
// Differential-drive car: two driven wheels and a ball caster.
// Роботът знае само себе си: размери, двигатели, енкодери, жироскоп, броня, ултразвуков далекомер.
import { geomAttrs } from '../materials.js';
import { rgba, COLORS } from '../world.js';
import { Rng, clamp, wrapPi, deg, rad } from '../util.js';

// Проектни стойности (обявени, не измерени)
const P = {
  r: 0.04,              // радиус на колелото, m
  track: 0.19,          // разстояние между колелата, m
  // Същият двигател като във версия 1.2, но редукторът е с 2 пъти по-малко предавателно число:
  // скоростта се удвоява, моментът пада наполовина, инерцията на ротора – 4 пъти (∝ число²).
  w0: 41.89,            // скорост на празен ход на колелото: 400 об/мин → rad/s
  // Версия 1.4: количката е 2 пъти по-тежка (стоманена тежест 1,6 kg), затова двигателят е 2 пъти по-силен
  // при същите обороти – ускорението и скоростта остават същите.
  tauStall: 0.6,        // въртящ момент при блокиране на колелото, N·m
  gearFriction: 0.005,  // сухо триене в редуктора, N·m
  armature: 1.125e-4,   // инерция на ротора × предавателно число², kg·m²
  viscous: 0.000125,    // вискозно триене в редуктора, N·m·s/rad
  cpr: 1440,            // импулса на енкодера за оборот на колелото
  vMax: 1.6, wMax: 3.0, // ограничения на контролера: m/s, rad/s
  aMax: 1.5, alphaMax: 6.0,
  decel: 1.0,           // забавяне при спиране в края на „move“, m/s²
  ctrlHz: 100
};

export const CAR_PARAMS = P;

export const car = {
  id: 'car',
  icon: '🚗',
  name: { bg: 'Количка', en: 'Car', de: 'Wagen' },
  about: {
    bg: 'Две колела с двигатели и опорна сачма. Кара напред и назад, завива и се обръща на място. Камера отпред, броня и ултразвуков далекомер.',
    en: 'Two motor wheels and a ball caster. Drives forward and back, turns and spins on the spot. Front camera, bumper and ultrasonic range sensor.',
    de: 'Zwei Motorräder und eine Stützkugel. Fährt vor und zurück, lenkt und dreht sich auf der Stelle. Frontkamera, Stoßfänger und Ultraschall-Abstandssensor.'
  },
  spawn: { x: -0.2, y: -0.6, yaw: 0 },
  cameras: [{ id: 'front', label: { bg: 'Предна камера', en: 'Front camera', de: 'Frontkamera' }, fovy: 55,
    where: { bg: 'Отпред, на 11,5 cm от пода, наклонена 10° надолу.', en: 'At the front, 11.5 cm above the floor, tilted 10° down.', de: 'Vorne, 11,5 cm über dem Boden, 10° nach unten geneigt.' } }],
  // Описание за менюто „Роботът“
  info: {
    move: {
      bg: ['Кара напред и назад до 1,6 m/s – два пъти по-бързо от версия 1.2. Двигателите стигат до 1,68 m/s.', 'Завива в движение и се обръща на място до 3 rad/s (около 170° в секунда).', 'Ускорява до 1,5 m/s²: от място до 1,6 m/s за около 1,1 s и 0,85 m.', 'Спира сам, ако бронята удари нещо.', 'Може да бута леки предмети. Не може да вдига, да скача или да се качва по стъпала.'],
      en: ['Drives forward and back at up to 1.6 m/s – twice as fast as version 1.2. The motors can reach 1.68 m/s.', 'Turns while driving and spins on the spot at up to 3 rad/s (about 170° per second).', 'Accelerates at up to 1.5 m/s²: from standstill to 1.6 m/s in about 1.1 s and 0.85 m.', 'Stops by itself when the bumper hits something.', 'Can push light objects. Cannot lift, jump or climb steps.'],
      de: ['Fährt vor und zurück mit bis zu 1,6 m/s – doppelt so schnell wie Version 1.2. Die Motoren schaffen 1,68 m/s.', 'Lenkt während der Fahrt und dreht sich auf der Stelle mit bis zu 3 rad/s (etwa 170° pro Sekunde).', 'Beschleunigt mit bis zu 1,5 m/s²: aus dem Stand auf 1,6 m/s in etwa 1,1 s und 0,85 m.', 'Hält von selbst an, wenn der Stoßfänger etwas trifft.', 'Kann leichte Gegenstände schieben. Kann nicht heben, springen oder Stufen steigen.']
    },
    sensors: {
      bg: ['Енкодери на колелата: 1440 импулса на оборот. От тях идва одометрията.', 'Жироскоп: посоката на завиване, с шум 0,05 °/s.', 'Броня отпред: усеща удар.', 'Ултразвуков далекомер напред: от 2 cm до 4 m, ±3 mm, на 4 cm от пода.'],
      en: ['Wheel encoders: 1440 counts per turn. Odometry comes from them.', 'Gyroscope: turning rate, with 0.05 °/s noise.', 'Front bumper: feels a hit.', 'Ultrasonic range sensor facing forward: 2 cm to 4 m, ±3 mm, 4 cm above the floor.'],
      de: ['Radencoder: 1440 Impulse pro Umdrehung. Daraus kommt die Odometrie.', 'Gyroskop: Drehrate, mit 0,05 °/s Rauschen.', 'Stoßfänger vorne: spürt einen Aufprall.', 'Ultraschall-Abstandssensor nach vorne: 2 cm bis 4 m, ±3 mm, 4 cm über dem Boden.']
    },
    body: {
      bg: ['Одометрия: къде мисли, че е спрямо началото (x, y, посока). Грешката расте с всяко приплъзване.'],
      en: ['Odometry: where it thinks it is relative to the start (x, y, heading). The error grows with every wheel slip.'],
      de: ['Odometrie: wo er glaubt zu sein, bezogen auf den Start (x, y, Richtung). Der Fehler wächst mit jedem Durchrutschen.']
    },
    specs: [
      [{ bg: 'Маса', en: 'Mass', de: 'Masse' }, '3,3 kg'],
      [{ bg: 'Размер', en: 'Size', de: 'Größe' }, '24 × 15 × 9 cm'],
      [{ bg: 'Колела', en: 'Wheels', de: 'Räder' }, 'Ø 8 cm · 19 cm'],
      [{ bg: 'Двигатели', en: 'Motors', de: 'Motoren' }, '0,6 N·m · 400 min⁻¹'],
      [{ bg: 'Управление', en: 'Control loop', de: 'Regelung' }, '100 Hz']
    ]
  },

  xml(p, pose) {
    const cx = (pose.x).toFixed(3), cy = (pose.y).toFixed(3), yaw = pose.yaw || 0;
    const pitch = rad(10), s = Math.sin(pitch), c = Math.cos(pitch);
    const wheel = side => {
      const y = side * P.track / 2;
      return `<body name="${p}wheel_${side > 0 ? 'l' : 'r'}" pos="0.04 ${y} 0">
        <joint name="${p}wheel_${side > 0 ? 'l' : 'r'}" type="hinge" axis="0 1 0" frictionloss="${P.gearFriction}" armature="${P.armature}" damping="${P.viscous}"/>
        <geom name="${p}tire_${side > 0 ? 'l' : 'r'}" type="cylinder" size="${P.r} 0.0125" zaxis="0 1 0" rgba="${rgba(COLORS.dark)}" ${geomAttrs('rubber', { mass: 0.06, condim: 3 })}/>
        <geom name="${p}hub_${side > 0 ? 'l' : 'r'}" type="cylinder" size="0.018 0.013" zaxis="0 1 0" rgba="${rgba(COLORS.orange)}" contype="0" conaffinity="0" mass="0.001"/>
      </body>`;
    };
    return {
      body: `<body name="${p}base" pos="${cx} ${cy} ${P.r + 0.002}" euler="0 0 ${yaw}">
      <freejoint name="${p}root"/>
      <geom name="${p}chassis" type="box" size="0.12 0.075 0.025" pos="0 0 0.022" rgba="${rgba(COLORS.robot)}" ${geomAttrs('abs', { mass: 1.4 })}/>
      <geom name="${p}ballast" type="box" size="0.1 0.06 0.0051" pos="0 0 0.0021" rgba="${rgba(COLORS.dark)}" contype="0" conaffinity="0" mass="1.6"/>
      <geom name="${p}deck" type="box" size="0.07 0.06 0.012" pos="-0.02 0 0.058" rgba="${rgba(COLORS.navy)}" ${geomAttrs('abs', { mass: 0.05 })}/>
      <geom name="${p}mast" type="box" size="0.012 0.03 0.022" pos="0.105 0 0.068" rgba="${rgba(COLORS.dark)}" ${geomAttrs('abs', { mass: 0.03 })}/>
      <geom name="${p}bumper" type="box" size="0.006 0.08 0.018" pos="0.127 0 0.015" rgba="${rgba(COLORS.orange)}" ${geomAttrs('rubber', { mass: 0.02 })}/>
      <site name="${p}bump" type="box" size="0.012 0.086 0.024" pos="0.127 0 0.015" rgba="0 0 0 0"/>
      <site name="${p}sonar" pos="0.134 0 0.04" zaxis="1 0 0" size="0.005" rgba="0 0 0 0"/>
      <site name="${p}imu" pos="0 0 0.02" size="0.005" rgba="0 0 0 0"/>
      <camera name="${p}front" pos="0.12 0 0.075" xyaxes="0 -1 0 ${s.toFixed(4)} 0 ${c.toFixed(4)}" fovy="${this.cameras[0].fovy}"/>
      ${wheel(1)}${wheel(-1)}
      <body name="${p}caster" pos="-0.09 0 ${-(P.r - 0.015)}">
        <joint name="${p}caster" type="ball" damping="0.00002"/>
        <geom name="${p}caster" type="sphere" size="0.015" rgba="${rgba(COLORS.can)}" ${geomAttrs('steel', { condim: 3 })}/>
      </body>
    </body>`,
      // Модел на постояннотоков двигател с редуктор: τ = τ_stall·u − (τ_stall/ω0)·ω, u ∈ [−1, 1] (ШИМ)
      actuator: ['l', 'r'].map(s => `<general name="${p}motor_${s}" joint="${p}wheel_${s}" ctrlrange="-1 1" gainprm="${P.tauStall}" biastype="affine" biasprm="0 0 ${-(P.tauStall / P.w0).toFixed(5)}" forcerange="${-P.tauStall} ${P.tauStall}"/>`).join('\n'),
      sensor: `<jointpos name="${p}enc_l" joint="${p}wheel_l"/><jointpos name="${p}enc_r" joint="${p}wheel_r"/>
        <gyro name="${p}gyro" site="${p}imu"/><accelerometer name="${p}accel" site="${p}imu"/>
        <touch name="${p}bump" site="${p}bump"/><rangefinder name="${p}sonar" site="${p}sonar"/>
        <framepos name="${p}true_pos" objtype="xbody" objname="${p}base"/><framequat name="${p}true_quat" objtype="xbody" objname="${p}base"/>`
    };
  },

  create(sim, p) { return new CarController(sim, p); }
};

class CarController {
  constructor(sim, p) {
    this.sim = sim; this.p = p; this.def = car;
    this.aL = sim.actuator(p + 'motor_l'); this.aR = sim.actuator(p + 'motor_r');
    this.reset();
  }
  reset() {
    this.rng = new Rng(7);
    this.prevTicks = null; this.wL = 0; this.wR = 0; this.iL = 0; this.iR = 0;
    this.vCmd = 0; this.wCmd = 0; this.vRef = 0; this.wRef = 0;
    this.odo = { x: 0, y: 0, th: 0, s: 0 };
    this.job = null; this.manualOn = false;
    this.bump = 0; this.range = -1;
  }
  ticks() {
    const q = 2 * Math.PI / P.cpr;
    return [Math.round(this.sim.sensor(this.p + 'enc_l')[0] / q), Math.round(this.sim.sensor(this.p + 'enc_r')[0] / q)];
  }
  // Вика се със 100 Hz от физичния цикъл
  control(dt) {
    const s = this.sim, p = this.p;
    // --- сензори (това е всичко, което роботът знае) ---
    const [tl, tr] = this.ticks();
    if (!this.prevTicks) this.prevTicks = [tl, tr];
    const q = 2 * Math.PI / P.cpr;
    const dl = (tl - this.prevTicks[0]) * q, dr = (tr - this.prevTicks[1]) * q;
    this.prevTicks = [tl, tr];
    this.wL += (dl / dt - this.wL) * 0.5; this.wR += (dr / dt - this.wR) * 0.5;
    // жироскоп: бял шум 0,05 °/s (MPU-6050 при 100 Hz)
    const gz = s.sensor(p + 'gyro')[2] + this.rng.normal() * rad(0.05);
    this.gz = gz;
    this.odo.th = wrapPi(this.odo.th + gz * dt);
    const ds = P.r * (dl + dr) / 2;
    this.odo.s += ds;
    this.odo.x += ds * Math.cos(this.odo.th); this.odo.y += ds * Math.sin(this.odo.th);
    this.bump = s.sensor(p + 'bump')[0];
    const rr = s.sensor(p + 'sonar')[0];
    this.range = rr < 0 || rr > 4 ? -1 : rr + this.rng.normal() * 0.003;   // HC-SR04: 2 cm – 4 m, ±3 mm

    // --- задача от езиков модел или ръчна команда ---
    if (this.job) this.job.step(dt);
    // --- рампа на скоростта ---
    this.vRef += clamp(this.vCmd - this.vRef, -P.aMax * dt, P.aMax * dt);
    this.wRef += clamp(this.wCmd - this.wRef, -P.alphaMax * dt, P.alphaMax * dt);
    // --- ПИ регулатор на скоростта на колелата ---
    const tL = (this.vRef - this.wRef * P.track / 2) / P.r, tR = (this.vRef + this.wRef * P.track / 2) / P.r;
    const pi = (target, meas, iKey) => {
      const e = target - meas;
      this[iKey] = clamp(this[iKey] + e * dt, -2, 2);
      if (Math.abs(target) < 1e-3 && Math.abs(meas) < 0.05) this[iKey] *= 0.9;
      return clamp(target / P.w0 + 0.08 * e + 1.2 * this[iKey], -1, 1);   // усилването е удвоено заедно с ω0
    };
    s.d.ctrl[this.aL] = pi(tL, this.wL, 'iL');
    s.d.ctrl[this.aR] = pi(tR, this.wR, 'iR');
  }
  // Ръчно управление: in = { x, y, rx, ry, buttons } в [-1, 1]
  manual(inp) {
    if (this.job && !inp.active) return;
    if (inp.active && this.job) this.cancel('manual');
    const slow = inp.slow ? 0.35 : 1;
    this.vCmd = clamp(inp.y, -1, 1) * P.vMax * slow;
    this.wCmd = clamp(-(Math.abs(inp.x) > Math.abs(inp.rx) ? inp.x : inp.rx), -1, 1) * P.wMax * slow;
  }
  stop() { this.vCmd = 0; this.wCmd = 0; }
  cancel(why) { if (this.job) { const j = this.job; this.job = null; this.stop(); j.finish(`stopped (${why})`); } }

  // ---------- действия за езиковия модел ----------
  actionsSpec() {
    return [
      '{"do":"move","m":0.5,"speed":0.25}  drive straight; m in metres, negative = backwards (max 3); speed 0.05–1.6 m/s (optional, default 0.25). Stops early if the bumper touches something (at full speed the car still hits hard).',
      '{"do":"turn","deg":90}  turn on the spot; positive = left (counter-clockwise), negative = right; -180…180.',
      '{"do":"wait","s":1}  do nothing for s seconds (max 5).'
    ];
  }
  selfDescription() {
    return [
      'You are a small differential-drive robot car on a floor. Body 24 cm long, 15 cm wide, 9 cm tall (camera at 11.5 cm height). Mass 3.3 kg.',
      'Two rubber wheels (radius 4 cm, 19 cm apart) with DC gear motors; the controller allows up to 1.6 m/s (motors 1.68 m/s), acceleration 1.5 m/s²; a steel ball caster at the back.',
      `Camera: front, ${this.def.cameras[0].fovy}° vertical field of view, 4:3, tilted 10° down. Things look smaller with distance; the floor meets the image bottom about 25 cm ahead.`,
      'Sensors: wheel encoders (odometry, drifts with wheel slip), gyroscope (heading), front bumper switch, ultrasonic range sensor pointing forward (2 cm – 4 m, narrow beam at 4 cm height, so it misses things lower than that).',
      'Odometry starts at x=0, y=0, heading 0° where you were when the episode started; x is forward at the start, y is left.'
    ].join('\n');
  }
  proprio() {
    return {
      odometry: { x_m: +this.odo.x.toFixed(3), y_m: +this.odo.y.toFixed(3), heading_deg: +deg(this.odo.th).toFixed(1) },
      speed_mps: +((this.wL + this.wR) / 2 * P.r).toFixed(3),
      bumper_pressed: this.bump > 0.5,
      front_range_m: this.range < 0 ? 'nothing within 4 m' : +this.range.toFixed(3)
    };
  }
  // Връща Promise с текстов резултат. Изпълнява се в стъпките на физиката.
  run(a) {
    return new Promise(resolve => {
      const self = this, start = { s: this.odo.s, th: this.odo.th };
      let t = 0, settle = 0;
      const finish = msg => { if (self.job === job) self.job = null; self.stop(); resolve(msg); };
      const job = { finish, step: null };
      if (a.do === 'move') {
        const m = clamp(+a.m || 0, -3, 3), vmax = clamp(+a.speed || 0.25, 0.05, P.vMax), dir = Math.sign(m) || 1;
        const timeout = Math.abs(m) / vmax * 2 + 3;
        job.step = dt => {
          t += dt;
          const done = (self.odo.s - start.s) * dir, rem = Math.abs(m) - done;
          if (dir > 0 && self.bump > 0.5) return finish(`bumper hit after ${done.toFixed(3)} m (asked ${m} m)`);
          if (rem <= 0.002) { self.vCmd = 0; self.wCmd = 0; if ((settle += dt) > 0.3) return finish(`moved ${(done * dir).toFixed(3)} m (asked ${m} m)`); return; }
          if (t > timeout) return finish(`timeout: moved only ${(done * dir).toFixed(3)} m of ${m} m (wheels blocked or slipping?)`);
          self.vCmd = dir * Math.min(vmax, Math.sqrt(2 * P.decel * rem) + 0.02);
          self.wCmd = clamp(3 * wrapPi(start.th - self.odo.th), -0.8, 0.8);
        };
      } else if (a.do === 'turn') {
        const d = rad(clamp(+a.deg || 0, -180, 180)), target = wrapPi(start.th + d);
        job.step = dt => {
          t += dt;
          const err = wrapPi(target - self.odo.th);
          self.vCmd = 0;
          if (Math.abs(err) < rad(0.5) && Math.abs(self.gz) < 0.05) { if ((settle += dt) > 0.2) return finish(`turned ${deg(wrapPi(self.odo.th - start.th)).toFixed(1)}° (asked ${a.deg}°)`); return; }
          if (t > Math.abs(d) / 0.5 + 4) return finish(`timeout: turned only ${deg(wrapPi(self.odo.th - start.th)).toFixed(1)}° of ${a.deg}° (blocked?)`);
          self.wCmd = Math.sign(err) * Math.min(1.5, Math.sqrt(2 * 3 * Math.abs(err)) + 0.05);
        };
      } else if (a.do === 'wait') {
        const T = clamp(+a.s || 1, 0, 5);
        job.step = dt => { self.vCmd = 0; self.wCmd = 0; if ((t += dt) >= T) finish(`waited ${T} s`); };
      } else {
        return resolve(`unknown action "${a.do}" – ignored`);
      }
      this.cancel('new action');
      this.job = job;
    });
  }
  // Точка за линията на изминатия път (истинската позиция, само за изгледа)
  trailPoint() { const p = this.truePose(); return [p.x, p.y, 0.004]; }
  // Истинска поза (само за рендера и „следи“ камерата; роботът не я вижда)
  truePose() {
    const pos = this.sim.sensor(this.p + 'true_pos'), q = this.sim.sensor(this.p + 'true_quat');
    return { x: pos[0], y: pos[1], z: pos[2], yaw: Math.atan2(2 * (q[0] * q[3] + q[1] * q[2]), 1 - 2 * (q[2] * q[2] + q[3] * q[3])) };
  }
}
