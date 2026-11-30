// Неподвижен робот с ръка: колона, 5 стави и захват с два пръста.
// Stationary robot arm: pedestal, 5 joints and a two-finger gripper.
// Роботът знае своята кинематика (решава обратната задача по собствения си модел), но не и околната среда.
import { geomAttrs } from '../materials.js';
import { rgba, COLORS } from '../world.js';
import { clamp, deg, rad } from '../util.js';

const BASE_H = 0.40;                         // височина на колоната = височина на масата
const J = [                                   // стави: граници, макс. скорост, усилване, момент
  { n: 'j1', lo: -170, hi: 170, v: 1.2, kp: 120, kv: 12, f: 12, arm: 0.05, damp: 1.0 },
  { n: 'j2', lo: -110, hi: 110, v: 1.0, kp: 320, kv: 28, f: 35, arm: 0.08, damp: 2.0 },
  { n: 'j3', lo: -150, hi: 150, v: 1.2, kp: 220, kv: 16, f: 18, arm: 0.05, damp: 1.0 },
  { n: 'j4', lo: -125, hi: 125, v: 2.0, kp: 60, kv: 3.5, f: 6, arm: 0.01, damp: 0.3 },
  { n: 'j5', lo: -180, hi: 180, v: 2.5, kp: 25, kv: 1.2, f: 2.5, arm: 0.005, damp: 0.1 }
];
const GRIP = { max: 0.04, force: 15, kp: 1500, kv: 25 };   // ход на пръст 4 cm, сила до 15 N
const HOME = { x: -0.02, y: -0.33, z: 0.30, yaw: 0, tilt: 0 };   // встрани, за да не пречи на камерата на главата
const ENC = 2 * Math.PI / 16384;                           // 14-битови абсолютни енкодери

export const arm = {
  id: 'arm',
  icon: '🦾',
  name: { bg: 'Ръка', en: 'Arm', de: 'Arm' },
  about: {
    bg: 'Колона, на нея ръка с 5 стави и захват с два пръста. Не се мести. Взима и подрежда неща на масата пред себе си. Камера на главата и камера на китката.',
    en: 'A pedestal with a 5-joint arm and a two-finger gripper. It does not move. It picks and places things on the table in front of it. Head camera and wrist camera.',
    de: 'Eine Säule mit einem Arm mit 5 Gelenken und Zweifinger-Greifer. Er bewegt sich nicht von der Stelle. Er greift und ordnet Dinge auf dem Tisch vor sich. Kopf- und Handgelenkkamera.'
  },
  spawn: { x: -1.48, y: 1.15, yaw: 0 },
  cameras: [
    { id: 'head', label: { bg: 'Камера на главата', en: 'Head camera', de: 'Kopfkamera' }, fovy: 45,
      where: { bg: 'На стойка зад ръката, на 1,20 m от пода. Гледа напред и 58° надолу към масата.', en: 'On a mast behind the arm, 1.20 m above the floor. Looks forward and 58° down at the table.', de: 'Auf einem Mast hinter dem Arm, 1,20 m über dem Boden. Blickt nach vorne und 58° nach unten auf den Tisch.' } },
    { id: 'wrist', label: { bg: 'Камера на китката', en: 'Wrist camera', de: 'Handgelenkkamera' }, fovy: 80,
      where: { bg: 'На дланта. Гледа покрай пръстите – удобна за точно хващане.', en: 'On the palm. Looks along the fingers – handy for precise grasping.', de: 'Auf der Handfläche. Blickt an den Fingern entlang – praktisch für genaues Greifen.' } }
  ],
  // Описание за менюто „Роботът“
  info: {
    move: {
      bg: ['Основата е закрепена за пода. Роботът не се мести.', '5 стави: завъртане на основата, рамо, лакът, китка нагоре-надолу и завъртане на китката.', 'Обхват: от 15 до 62 cm от оста на колоната.', 'Движи върха на ръката по права линия, до 0,25 m/s.', 'Захват с два пръста: отваря до 8 cm и стиска до 15 N (около 7,5 N на пръст).', 'Вдига до около 1 kg. Ставите имат ограничен момент: при тежък товар или пречка спира.'],
      en: ['The base is fixed to the floor. The robot does not move around.', '5 joints: base rotation, shoulder, elbow, wrist up-down and wrist rotation.', 'Reach: 15 to 62 cm from the pedestal axis.', 'Moves the fingertip in a straight line, up to 0.25 m/s.', 'Two-finger gripper: opens up to 8 cm and squeezes up to 15 N (about 7.5 N per finger).', 'Lifts up to about 1 kg. Joint torque is limited: with a heavy load or an obstacle it stops.'],
      de: ['Die Basis ist am Boden befestigt. Der Roboter bewegt sich nicht von der Stelle.', '5 Gelenke: Drehung der Basis, Schulter, Ellbogen, Handgelenk hoch-runter und Drehung des Handgelenks.', 'Reichweite: 15 bis 62 cm von der Säulenachse.', 'Bewegt die Fingerspitze geradlinig, bis 0,25 m/s.', 'Zweifinger-Greifer: öffnet bis 8 cm und drückt bis 15 N (etwa 7,5 N pro Finger).', 'Hebt bis etwa 1 kg. Das Gelenkmoment ist begrenzt: bei schwerer Last oder einem Hindernis bleibt er stehen.']
    },
    sensors: {
      bg: ['Абсолютни енкодери на ставите (14 бита). От тях и собствения модел знае точно къде е върхът.', 'Разстояние между пръстите.', 'Сила на допир по гумените накладки на пръстите.'],
      en: ['Absolute joint encoders (14 bit). With its own model it knows exactly where the fingertip is.', 'Gap between the fingers.', 'Touch force on the rubber finger pads.'],
      de: ['Absolute Gelenkencoder (14 Bit). Mit dem eigenen Modell weiß er genau, wo die Fingerspitze ist.', 'Abstand zwischen den Fingern.', 'Berührungskraft an den Gummipolstern der Finger.']
    },
    body: {
      bg: ['Позата на ставите и последната цел на върха. Не помни къде са предметите.'],
      en: ['The joint pose and the last fingertip target. It does not remember where objects are.'],
      de: ['Die Gelenkstellung und das letzte Ziel der Fingerspitze. Er merkt sich nicht, wo Gegenstände sind.']
    },
    specs: [
      [{ bg: 'Колона', en: 'Pedestal', de: 'Säule' }, '40 cm · 40 kg'],
      [{ bg: 'Рамо / предмишница', en: 'Upper arm / forearm', de: 'Oberarm / Unterarm' }, '32 cm / 30 cm'],
      [{ bg: 'Маса на ръката', en: 'Arm mass', de: 'Masse des Arms' }, '≈ 3,4 kg'],
      [{ bg: 'Моменти на ставите', en: 'Joint torques', de: 'Gelenkmomente' }, '12 / 35 / 18 / 6 / 2,5 N·m'],
      [{ bg: 'Скорост на ставите', en: 'Joint speed', de: 'Gelenkgeschwindigkeit' }, '1,0 – 2,5 rad/s'],
      [{ bg: 'Управление', en: 'Control loop', de: 'Regelung' }, '100 Hz']
    ]
  },

  xml(p, pose) {
    const link = (name, mat = COLORS.robot) => rgba(mat);
    const jnt = (j, axis) => `<joint name="${p}${j.n}" axis="${axis}" range="${rad(j.lo).toFixed(4)} ${rad(j.hi).toFixed(4)}" armature="${j.arm}" damping="${j.damp}" frictionloss="0.02" actuatorfrcrange="${-j.f} ${j.f}" actuatorgravcomp="true"/>`;
    const finger = (side) => {
      const s = side === 'l' ? 1 : -1;
      return `<body name="${p}finger_${side}" pos="0 0 0.03" gravcomp="1">
        <joint name="${p}f${side}" type="slide" axis="0 ${s} 0" range="0 ${GRIP.max}" armature="0.002" damping="2" actuatorgravcomp="true"/>
        <geom name="${p}finger_${side}" type="box" pos="0 ${s * 0.008} 0.035" size="0.012 0.004 0.035" rgba="${link('', COLORS.dark)}" ${geomAttrs('abs', { mass: 0.04 })}/>
        <geom name="${p}pad_${side}" type="box" pos="0 ${s * 0.002} 0.05" size="0.011 0.002 0.022" rgba="${rgba(COLORS.orange)}" ${geomAttrs('rubber', { mass: 0.005, condim: 4, torsion: 0.005 })}/>
        <site name="${p}pad_${side}" type="box" pos="0 ${s * 0.002} 0.05" size="0.013 0.004 0.024" rgba="0 0 0 0"/>
      </body>`;
    };
    return {
      body: `<body name="${p}base" pos="${pose.x} ${pose.y} 0" euler="0 0 ${pose.yaw || 0}">
      <geom name="${p}pedestal" type="cylinder" size="0.09 ${BASE_H / 2}" pos="0 0 ${BASE_H / 2}" rgba="${rgba(COLORS.dark)}" ${geomAttrs('steel', { mass: 40 })}/>
      <geom name="${p}mast" type="capsule" fromto="-0.14 0 0.05 -0.14 0 1.19" size="0.015" rgba="${rgba(COLORS.dark)}" ${geomAttrs('steel', { mass: 1 })}/>
      <geom name="${p}headbox" type="box" pos="-0.14 0 1.21" size="0.035 0.06 0.03" rgba="${rgba(COLORS.navy)}" ${geomAttrs('abs', { mass: 0.3 })}/>
      <camera name="${p}head" pos="-0.10 0 1.20" xyaxes="0 -1 0 0.848 0 0.530" fovy="${this.cameras[0].fovy}"/>
      <body name="${p}l1" pos="0 0 ${BASE_H}">
        ${jnt(J[0], '0 0 1')}
        <geom name="${p}turret" type="cylinder" size="0.07 0.04" pos="0 0 0.04" rgba="${link()}" ${geomAttrs('abs', { mass: 1.0 })}/>
        <body name="${p}l2" pos="0 0 0.12" gravcomp="1">
          ${jnt(J[1], '0 1 0')}
          <geom name="${p}shoulder" type="cylinder" size="0.045 0.05" zaxis="0 1 0" rgba="${rgba(COLORS.orange)}" ${geomAttrs('abs', { mass: 0.3 })}/>
          <geom name="${p}upper" type="capsule" fromto="0 0 0.04 0 0 0.29" size="0.035" rgba="${link()}" ${geomAttrs('abs', { mass: 0.8 })}/>
          <body name="${p}l3" pos="0 0 0.32" gravcomp="1">
            ${jnt(J[2], '0 1 0')}
            <geom name="${p}elbow" type="cylinder" size="0.04 0.042" zaxis="0 1 0" rgba="${rgba(COLORS.orange)}" ${geomAttrs('abs', { mass: 0.2 })}/>
            <geom name="${p}fore" type="capsule" fromto="0 0 0.04 0 0 0.27" size="0.03" rgba="${link()}" ${geomAttrs('abs', { mass: 0.5 })}/>
            <body name="${p}l4" pos="0 0 0.30" gravcomp="1">
              ${jnt(J[3], '0 1 0')}
              <geom name="${p}wristj" type="cylinder" size="0.032 0.035" zaxis="0 1 0" rgba="${rgba(COLORS.orange)}" ${geomAttrs('abs', { mass: 0.15 })}/>
              <geom name="${p}wrist" type="capsule" fromto="0 0 0.03 0 0 0.05" size="0.025" rgba="${link()}" ${geomAttrs('abs', { mass: 0.1 })}/>
              <body name="${p}l5" pos="0 0 0.06" gravcomp="1">
                ${jnt(J[4], '0 0 1')}
                <geom name="${p}palm" type="box" pos="0 0 0.015" size="0.025 0.052 0.015" rgba="${rgba(COLORS.navy)}" ${geomAttrs('abs', { mass: 0.25 })}/>
                <camera name="${p}wrist" pos="-0.032 0 0.02" xyaxes="0 -1 0 -1 0 0" fovy="${this.cameras[1].fovy}"/>
                <site name="${p}tcp" pos="0 0 0.08" size="0.004" rgba="0 0 0 0"/>
                ${finger('l')}${finger('r')}
              </body>
            </body>
          </body>
        </body>
      </body>
    </body>`,
      contact: `<exclude body1="${p}finger_l" body2="${p}finger_r"/>`,
      equality: `<joint joint1="${p}fr" joint2="${p}fl" polycoef="0 1 0 0 0" solref="0.004 1"/>`,
      actuator: J.map(j => `<position name="${p}a_${j.n}" joint="${p}${j.n}" kp="${j.kp}" kv="${j.kv}" ctrlrange="${rad(j.lo).toFixed(4)} ${rad(j.hi).toFixed(4)}" forcerange="${-j.f} ${j.f}"/>`).join('\n') +
        `\n<position name="${p}a_grip" joint="${p}fl" kp="${GRIP.kp}" kv="${GRIP.kv}" ctrlrange="0 ${GRIP.max}" forcerange="${-GRIP.force} ${GRIP.force}"/>`,
      sensor: J.map(j => `<jointpos name="${p}enc_${j.n}" joint="${p}${j.n}"/>`).join('') +
        `<jointpos name="${p}enc_fl" joint="${p}fl"/><touch name="${p}touch_l" site="${p}pad_l"/><touch name="${p}touch_r" site="${p}pad_r"/>` +
        `<actuatorfrc name="${p}grip_frc" actuator="${p}a_grip"/>`
    };
  },

  create(sim, p, pose) { return new ArmController(sim, p, pose || arm.spawn); }
};

// ---------- малка линейна алгебра ----------
function solve(A, b, n) {                      // Гаус с избор на главен елемент; A е n×n (плосък масив)
  A = A.slice(); b = b.slice();
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r * n + c]) > Math.abs(A[piv * n + c])) piv = r;
    if (piv !== c) { for (let k = 0; k < n; k++) [A[c * n + k], A[piv * n + k]] = [A[piv * n + k], A[c * n + k]]; [b[c], b[piv]] = [b[piv], b[c]]; }
    const d = A[c * n + c] || 1e-12;
    for (let r = c + 1; r < n; r++) {
      const f = A[r * n + c] / d;
      if (!f) continue;
      for (let k = c; k < n; k++) A[r * n + k] -= f * A[c * n + k];
      b[r] -= f * b[c];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r * n + k] * x[k]; x[r] = s / (A[r * n + r] || 1e-12); }
  return x;
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => { const l = norm(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

class ArmController {
  constructor(sim, p, pose) {
    this.sim = sim; this.p = p; this.def = arm; this.pose = pose;
    const mj = sim.mj, m = sim.m;
    this.qadr = J.map(j => sim.jointQpos(p + j.n));
    this.dadr = J.map(j => sim.jointDof(p + j.n));
    this.act = J.map(j => sim.actuator(p + 'a_' + j.n));
    this.aGrip = sim.actuator(p + 'a_grip');
    this.fingerQ = [sim.jointQpos(p + 'fl'), sim.jointQpos(p + 'fr')];
    this.tcp = sim.id('SITE', p + 'tcp');
    this.jacp = new mj.DoubleBuffer(3 * m.nv); this.jacr = new mj.DoubleBuffer(3 * m.nv);
    this.c = Math.cos(pose.yaw || 0); this.s = Math.sin(pose.yaw || 0);
    this.reset();
  }
  // база → свят и обратно
  toWorld(v) { return [this.pose.x + this.c * v[0] - this.s * v[1], this.pose.y + this.s * v[0] + this.c * v[1], BASE_H + v[2]]; }
  toBase(w) { const dx = w[0] - this.pose.x, dy = w[1] - this.pose.y; return [this.c * dx + this.s * dy, -this.s * dx + this.c * dy, w[2] - BASE_H]; }
  dirToWorld(v) { return [this.c * v[0] - this.s * v[1], this.s * v[0] + this.c * v[1], v[2]]; }

  reset() {
    this.job = null;
    this.target = { ...HOME };
    const sol = this.ik(this.target, J.map(() => 0).map((_, i) => [0, 0.6, 1.6, 0.9, 0][i]));
    this.qs = sol.q.slice(); this.integ = J.map(() => 0);
    this.traj = null; this.gripCmd = GRIP.max; this.gripClosed = false;
    // начална поза направо в състоянието на симулацията
    const d = this.sim.d;
    this.qs.forEach((q, i) => { d.qpos[this.qadr[i]] = q; d.ctrl[this.act[i]] = q; });
    d.qpos[this.fingerQ[0]] = GRIP.max; d.qpos[this.fingerQ[1]] = GRIP.max; d.ctrl[this.aGrip] = GRIP.max;
    this.sim.mj.mj_forward(this.sim.m, d);
  }
  encoders() { return J.map(j => Math.round(this.sim.sensor(this.p + 'enc_' + j.n)[0] / ENC) * ENC); }

  // Права кинематика по собствения модел: q → поза на TCP в базата
  fk(q) {
    const { mj, m, kin } = this.sim;
    q.forEach((v, i) => { kin.qpos[this.qadr[i]] = v; });
    mj.mj_kinematics(m, kin);
    const i = this.tcp, x = kin.site_xpos, R = kin.site_xmat;
    return { pos: this.toBase([x[3 * i], x[3 * i + 1], x[3 * i + 2]]), R: Array.from(R.subarray(9 * i, 9 * i + 9)) };
  }
  // Желана ориентация: z – посоката на подход, y – оста на затваряне на пръстите
  frame(t) {
    const tilt = rad(clamp(t.tilt ?? 0, 0, 90)), yaw = rad(t.yaw ?? 0);
    const r = Math.hypot(t.x, t.y), rho = r > 0.03 ? [t.x / r, t.y / r, 0] : [1, 0, 0];
    const z = unit([Math.sin(tilt) * rho[0], Math.sin(tilt) * rho[1], -Math.cos(tilt)]);
    let y0 = [-Math.sin(yaw), Math.cos(yaw), 0];
    let y = [y0[0] - dot(y0, z) * z[0], y0[1] - dot(y0, z) * z[1], y0[2] - dot(y0, z) * z[2]];
    if (norm(y) < 0.2) y = cross([0, 0, 1], rho);
    y = unit(y);
    const x = cross(y, z);
    return [this.dirToWorld(x), this.dirToWorld(y), this.dirToWorld(z)];
  }
  // Обратна кинематика: затихнали най-малки квадрати по собствения модел
  ik(t, q0) {
    const { mj, m, kin } = this.sim;
    const q = (q0 || this.qs).slice();
    const pw = this.toWorld([t.x, t.y, t.z]), [xd, yd, zd] = this.frame(t);
    const wR = 0.25, lam2 = 0.01 * 0.01, nv = m.nv;
    let eP = 1, eR = 1;
    for (let it = 0; it < 80; it++) {
      q.forEach((v, i) => { kin.qpos[this.qadr[i]] = v; });
      mj.mj_kinematics(m, kin); mj.mj_comPos(m, kin);
      const i = this.tcp, X = kin.site_xpos, R = kin.site_xmat;
      const p = [X[3 * i], X[3 * i + 1], X[3 * i + 2]];
      const col = k => [R[9 * i + k], R[9 * i + 3 + k], R[9 * i + 6 + k]];
      const xc = col(0), yc = col(1), zc = col(2);
      const ep = [pw[0] - p[0], pw[1] - p[1], pw[2] - p[2]];
      // пръстите са симетрични: ±y е една и съща хватка
      const ys = dot(yc, yd) < 0 ? [-yd[0], -yd[1], -yd[2]] : yd, xs = dot(yc, yd) < 0 ? [-xd[0], -xd[1], -xd[2]] : xd;
      const a = cross(xc, xs), b = cross(yc, ys), c = cross(zc, zd);
      const er = [0.5 * (a[0] + b[0] + c[0]), 0.5 * (a[1] + b[1] + c[1]), 0.5 * (a[2] + b[2] + c[2])];
      eP = norm(ep); eR = norm(er);
      if (eP < 5e-4 && eR < 5e-3) break;
      mj.mj_jacSite(m, kin, this.jacp, this.jacr, i);
      const jp = this.jacp.GetView(), jr = this.jacr.GetView();
      const Jm = [];                                    // 6×5
      for (let r = 0; r < 3; r++) Jm.push(this.dadr.map(dof => jp[r * nv + dof]));
      for (let r = 0; r < 3; r++) Jm.push(this.dadr.map(dof => wR * jr[r * nv + dof]));
      const e = [...ep, wR * er[0], wR * er[1], wR * er[2]];
      const A = new Array(36).fill(0);
      for (let r = 0; r < 6; r++) for (let s = 0; s < 6; s++) { let v = 0; for (let k = 0; k < 5; k++) v += Jm[r][k] * Jm[s][k]; A[r * 6 + s] = v + (r === s ? lam2 : 0); }
      const y = solve(A, e, 6);
      for (let k = 0; k < 5; k++) {
        let dq = 0; for (let r = 0; r < 6; r++) dq += Jm[r][k] * y[r];
        q[k] = clamp(q[k] + clamp(dq, -0.25, 0.25), rad(J[k].lo), rad(J[k].hi));
      }
    }
    return { q, errP: eP, errR: eR, ok: eP < 0.005 && eR < 0.05 };
  }
  // Плавна траектория до q (синхронизирани стави, профил 3u²−2u³)
  goTo(q, speed = 1) {
    let T = 0.25;
    q.forEach((v, i) => { T = Math.max(T, 1.5 * Math.abs(v - this.qs[i]) / (J[i].v * speed)); });
    this.traj = { q0: this.qs.slice(), q1: q.slice(), T, t: 0 };
  }

  // Права линия на върха (MoveL): ИК на всеки ~1 cm, после плавно по точките
  goLine(tgt, speed = 1) {
    const a = { ...this.target, yaw: this.target.yaw ?? 0, tilt: this.target.tilt ?? 0 };
    const dist = Math.hypot(tgt.x - a.x, tgt.y - a.y, tgt.z - a.z);
    const N = clamp(Math.ceil(Math.max(dist / 0.01, Math.abs(tgt.yaw - a.yaw) / 5, Math.abs(tgt.tilt - a.tilt) / 5)), 1, 80);
    let q = this.qs.slice();
    const pts = [q.slice()];
    let segT = 0;
    for (let i = 1; i <= N; i++) {
      const u = i / N, L = (k) => a[k] + (tgt[k] - a[k]) * u;
      const sol = this.ik({ x: L('x'), y: L('y'), z: L('z'), yaw: L('yaw'), tilt: L('tilt') }, q);
      if (sol.errP > 0.01 || sol.errR > 0.1) return { ok: false, err: sol.errP, at: u };
      segT += Math.max(...sol.q.map((v, j) => Math.abs(v - q[j]) / (J[j].v * speed)));
      q = sol.q; pts.push(q.slice());
    }
    const T = Math.max(0.3, 1.5 * segT, 1.5 * dist / (0.25 * speed));
    this.traj = { pts, T, t: 0 };
    return { ok: true, T };
  }

  control(dt) {
    const d = this.sim.d;
    if (this.job) this.job.step(dt);
    if (this.traj) {
      const tr = this.traj; tr.t += dt;
      const u = clamp(tr.t / tr.T, 0, 1), s = u * u * (3 - 2 * u);
      if (tr.pts) {
        const f = s * (tr.pts.length - 1), i = Math.min(tr.pts.length - 2, Math.floor(f)), w = f - i;
        this.qs = tr.pts[i].map((a, k) => a + (tr.pts[i + 1][k] - a) * w);
      } else this.qs = tr.q0.map((a, i) => a + (tr.q1[i] - a) * s);
      if (u >= 1) this.traj = null;
    }
    const enc = this.encoders();
    this.enc = enc;
    this.qs.forEach((q, i) => {
      this.integ[i] = clamp(this.integ[i] + 3 * (q - enc[i]) * dt, -0.08, 0.08);   // интегрална част на сервото
      d.ctrl[this.act[i]] = clamp(q + this.integ[i], rad(J[i].lo), rad(J[i].hi));
    });
    d.ctrl[this.aGrip] = this.gripCmd;
  }

  // Ръчно: движи върха на ръката в координатите на базата
  manual(inp, dt) {
    if (this.job && !inp.active) return;
    if (inp.active && this.job) this.cancel('manual');
    if (inp.pressed?.grip) this.gripCmd = this.gripCmd > 0.001 ? 0 : GRIP.max, this.gripClosed = this.gripCmd === 0;
    if (inp.pressed?.home) { this.target = { ...HOME }; const s = this.ik(this.target); this.goTo(s.q); return; }
    if (!inp.active) return;
    const v = (inp.slow ? 0.05 : 0.15) * dt, t = this.target;
    const nt = {
      x: clamp(t.x + inp.y * v, -0.1, 0.7), y: clamp(t.y - inp.x * v, -0.6, 0.6), z: clamp(t.z + inp.ry * v, -0.38, 0.65),
      yaw: clamp(t.yaw - inp.rx * 90 * dt, -90, 90), tilt: clamp(t.tilt + (inp.tilt || 0) * 60 * dt, 0, 90)
    };
    const sol = this.ik(nt);
    if (sol.errP < 0.01) {
      this.target = nt;
      // следи целта без нова траектория, но с ограничение на скоростта на ставите
      this.traj = null;
      this.qs = this.qs.map((q, i) => q + clamp(sol.q[i] - q, -J[i].v * dt, J[i].v * dt));
    }
  }
  cancel(why) { if (this.job) { const j = this.job; this.job = null; j.finish(`stopped (${why})`); } }

  actionsSpec() {
    return [
      '{"do":"reach","x":0.35,"y":0.0,"z":0.05,"yaw":0,"tilt":0}  move the fingertip centre IN A STRAIGHT LINE to (x,y,z) in metres in YOUR base frame. yaw (deg, -90…90) turns the line along which the fingers close: 0 = fingers close along y (left-right). tilt (deg, 0…90): 0 = gripper points straight down, 90 = points horizontally away from you. Optional "speed" 0.2–1.',
      '{"do":"move","dx":0,"dy":0,"dz":0.05}  move the fingertip relative to where it is now (metres, base frame), keeping yaw/tilt.',
      '{"do":"grip","close":true}  close the fingers (up to 15 N); {"do":"grip","close":false} opens them fully (8 cm gap). Reports the gap and the finger force.',
      '{"do":"home"}  go to the rest pose (parked to your right, out of the head camera view).',
      '{"do":"joints","deg":[0,30,90,60,0]}  set the five joint angles directly (expert use).',
      '{"do":"wait","s":1}  do nothing (max 5 s).'
    ];
  }
  selfDescription() {
    return [
      'You are a robot arm bolted on top of a 40 cm steel pedestal; you cannot move your base. Arm: 5 joints (base yaw, shoulder, elbow, wrist pitch, wrist roll) and a parallel two-finger gripper with rubber pads (max opening 8 cm, grip force up to 15 N). Payload up to about 1 kg.',
      'Your base frame: origin at the top centre of your pedestal (40 cm above the floor); x points forward (where your head camera looks), y to your left, z up. Reach: about 0.15–0.62 m from the base axis; the fingertip centre can go down to z ≈ -0.38 (floor) near the pedestal, but most work is near z = 0.',
      'Head camera: on a mast behind the arm at base (-0.10, 0, 0.80) m, looking straight forward (along x) and 58° down, 45° vertical field of view, 4:3. The image centre looks at about (0.40, 0, 0) in your base frame; the image bottom edge at about x = 0.03, the top edge at about x = 1.02 (on the plane z = 0). Left in the image = +y.',
      'Wrist camera: on the gripper palm, looking along the fingers (when the gripper points down it looks straight down; the top of the image is away from your base), 80° field of view. Great for final alignment before grasping.',
      'Sensors: joint encoders (exact fingertip position from your own model), finger gap, finger touch force. You do NOT know what objects exist or where they are, except from images.'
    ].join('\n');
  }
  proprio() {
    const enc = this.enc || this.encoders(), f = this.fk(enc);
    const gap = 2 * this.sim.sensor(this.p + 'enc_fl')[0];
    const tl = this.sim.sensor(this.p + 'touch_l')[0], tr = this.sim.sensor(this.p + 'touch_r')[0];
    const zt = [f.R[2], f.R[5], f.R[8]];
    return {
      fingertip_base_m: { x: +f.pos[0].toFixed(3), y: +f.pos[1].toFixed(3), z: +f.pos[2].toFixed(3) },
      gripper_points_down_deg_off: +deg(Math.acos(clamp(-zt[2], -1, 1))).toFixed(1),
      joints_deg: enc.map(q => +deg(q).toFixed(1)),
      finger_gap_mm: +(gap * 1000).toFixed(1),
      finger_force_N: +((tl + tr) / 2).toFixed(1),
      holding_something: this.gripClosed && gap > 0.004 && tl > 1 && tr > 1
    };
  }
  run(a) {
    return new Promise(resolve => {
      const self = this;
      let t = 0, settle = 0;
      const finish = msg => { if (self.job === job) self.job = null; resolve(msg); };
      const job = { finish, step: null };
      const reachJob = (tgt, speed) => {
        const sol = self.ik(tgt);
        if (sol.errP > 0.01) return resolve(`cannot reach (${tgt.x.toFixed(3)}, ${tgt.y.toFixed(3)}, ${tgt.z.toFixed(3)}) with tilt ${tgt.tilt ?? 0}°: out of range by ${(sol.errP * 100).toFixed(1)} cm. Nothing moved.`), false;
        const line = self.goLine(tgt, clamp(+speed || 1, 0.2, 1));
        if (!line.ok) return resolve(`cannot move there in a straight line: the path leaves your reach ${Math.round(line.at * 100)}% of the way. Try an intermediate point. Nothing moved.`), false;
        self.target = { ...tgt };
        job.step = dt => {
          t += dt;
          if (self.traj) return;
          const enc = self.enc || self.encoders();
          const lag = Math.max(...enc.map((q, i) => Math.abs(q - self.qs[i])));
          if (lag < rad(0.3) || t > self.trajT + 2.5) {
            if ((settle += dt) < 0.15 && t <= self.trajT + 2.5) return;
            const f = self.fk(enc).pos, err = Math.hypot(f[0] - tgt.x, f[1] - tgt.y, f[2] - tgt.z);
            finish(err < 0.01 ? `reached (${f.map(v => v.toFixed(3)).join(', ')}), error ${(err * 1000).toFixed(0)} mm`
              : `blocked: fingertip stopped at (${f.map(v => v.toFixed(3)).join(', ')}), ${(err * 100).toFixed(1)} cm short of the target – something is in the way or too heavy`);
          }
        };
        self.trajT = self.traj ? self.traj.T : 0;
        return true;
      };
      if (a.do === 'reach') {
        const tgt = { x: +a.x || 0, y: +a.y || 0, z: +a.z || 0, yaw: clamp(+a.yaw || 0, -90, 90), tilt: clamp(+a.tilt || 0, 0, 90) };
        if (!reachJob(tgt, a.speed)) return;
      } else if (a.do === 'move') {
        const c = self.target;
        const tgt = { ...c, x: c.x + (+a.dx || 0), y: c.y + (+a.dy || 0), z: c.z + (+a.dz || 0) };
        if (!reachJob(tgt, a.speed)) return;
      } else if (a.do === 'home') {
        if (!reachJob({ ...HOME }, 1)) return;
      } else if (a.do === 'joints') {
        const q = (Array.isArray(a.deg) ? a.deg : []).slice(0, 5).map((v, i) => clamp(rad(+v || 0), rad(J[i].lo), rad(J[i].hi)));
        while (q.length < 5) q.push(self.qs[q.length]);
        self.goTo(q);
        self.trajT = self.traj.T;
        job.step = dt => {
          t += dt;
          if (self.traj) return;
          if ((settle += dt) > 0.3) { const f = self.fk(self.encoders()).pos; self.target = { ...self.target, x: f[0], y: f[1], z: f[2] }; finish(`joints set; fingertip at (${f.map(v => v.toFixed(3)).join(', ')})`); }
        };
      } else if (a.do === 'grip') {
        const close = a.close !== false && a.open !== true;
        self.gripCmd = close ? 0 : GRIP.max; self.gripClosed = close;
        let still = 0, prev = null;
        job.step = dt => {
          t += dt;
          const g = self.sim.sensor(self.p + 'enc_fl')[0];
          if (prev != null && Math.abs(g - prev) < 2e-5) still += dt; else still = 0;
          prev = g;
          if ((still > 0.25 && t > 0.3) || t > 3) {
            const pr = self.proprio();
            if (!close) return finish(`opened: gap ${pr.finger_gap_mm} mm`);
            finish(pr.holding_something ? `closed on something about ${pr.finger_gap_mm} mm wide, finger force ${pr.finger_force_N} N`
              : `closed on nothing (gap ${pr.finger_gap_mm} mm)`);
          }
        };
      } else if (a.do === 'wait') {
        const T = clamp(+a.s || 1, 0, 5);
        job.step = dt => { if ((t += dt) >= T) finish(`waited ${T} s`); };
      } else {
        return resolve(`unknown action "${a.do}" – ignored`);
      }
      this.cancel('new action');
      this.job = job;
    });
  }
  trailPoint() { const i = this.tcp, x = this.sim.d.site_xpos; return [x[3 * i], x[3 * i + 1], x[3 * i + 2]]; }
  truePose() { return { x: this.pose.x, y: this.pose.y, z: BASE_H, yaw: this.pose.yaw || 0 }; }
}
