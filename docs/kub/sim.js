// Cube-figure simulation on top of Bullet (ammo.js).
// Units outside this file: 1 = 10 cm (one cube pitch), kg, seconds. y is up.
//
// A cube that is standing or lying still is a static body, so tall stacks and heaps
// neither creep nor cost anything. It becomes a live rigid body when
//   - something fast is about to hit it, or
//   - a moving cube touches it, or
//   - the cubes it rested on in the figure have left.
(function (root) {
  const G = 98.1;
  const S = 0.95;                 // cube edge; neighbours in a figure stand 0.05 apart sideways
  const BALL_R = 1.1;
  const HZ = 120;
  // Bullet works in units of a third of a cube. Its broadphase pads every moving box by a fixed 0.05,
  // and at this scale that padding is thinner than the gap between neighbours, so a cube in a packed
  // figure is paired only with the cubes it really touches. That is what keeps 20 000 cubes in memory.
  const K = 3, INV = 1 / K;
  const HOME = 0, LOOSE = 1, FLY = 2, REST = 3;
  // HOME  static, in its place in the figure      LOOSE live, still in its place
  // FLY   live, has left its place                REST  static, lying where it stopped
  const LEAVE = 0.12;              // displacement at which a cube no longer carries what is on it
  const AIR_CUBE = 0.0063 / 10;   // ½·ρ·Cd·A for a 10 cm cube, in these units
  const AIR_BALL = 0.0107 / 10;
  const CELL = 2;                 // cell size of the hash that finds resting cubes
  const WAKE_ALL2 = 16;           // a cube faster than 4 (40 cm/s) wakes every resting cube it reaches
  const TRAVEL2 = 0.15 * 0.15;    // a slower one wakes only what lies on it, once per 1.5 cm it travels;
  const STUCK = 0.8;              // and a cube that has not travelled that far in this many seconds is at rest
  const NEAR2 = 0.45 * 0.45, WEDGED = 1.2;   // so is one that keeps bouncing within half a cube of one spot:
                                  // wedged between resting cubes, the solver would shake it for ever
  // A standing cube is held by friction on its top and bottom faces. A blow frees it only if its momentum
  // beats that friction over a ~20 ms contact:  m·v > μ·g·τ·m_cube·(1 + 2·cubes resting on it).
  // In these units (v in 10 cm/s) the constant is 0.55 · 9.81 · 0.02 · 10 ≈ 1.08.
  const LOCK = 1.08;
  // Memory model of the engine's fixed heap, measured on 20 000-cube collapses: a fixed part, a part per
  // cube in the pool, and about 1.7 kB per contact record ("manifold") including the solver's share.
  // A moving cube in dense rubble holds up to about twelve of them.
  const BYTES_FIXED = 10e6, BYTES_PER_CUBE = 900, BYTES_PER_MANIFOLD = 1700, MANIFOLDS_PER_LIVE = 12;

  function Sim(Ammo, opt) {
    opt = opt || {};
    const A = this.A = Ammo;
    this.n = 0; this.cap = 0;
    const cfg = new A.btDefaultCollisionConfiguration();
    this.dispatcher = new A.btCollisionDispatcher(cfg);
    this.broadphase = new A.btDbvtBroadphase();
    this.world = new A.btDiscreteDynamicsWorld(this.dispatcher, this.broadphase, new A.btSequentialImpulseConstraintSolver(), cfg);
    this.v = new A.btVector3(0, 0, 0); this.v2 = new A.btVector3(0, 0, 0);
    this.zero = new A.btVector3(0, 0, 0); this.unit = new A.btVector3(1, 1, 1);
    this.tr = new A.btTransform();
    this.cubeInertia = new A.btVector3(0, 0, 0);
    this.world.setGravity(this._vec(0, -G * K, 0));
    const tune = this._tune(opt.iterations || 6);
    this.tuned = tune.solver;
    this.flagAt = tune.flagAt;                   // address of Bullet's "refresh every bounding box each step" switch
    if (this.flagAt) A.HEAPU8[this.flagAt] = 0;  // only moving bodies need it; build() turns it on for one step
    this.heapBytes = A.HEAP8 ? A.HEAP8.length : 64 << 20;

    const ground = this._body(new A.btBoxShape(this._vec(4000 * K, 50 * K, 4000 * K)), 0);
    this.tr.setIdentity(); this.tr.setOrigin(this._vec(0, -50 * K, 0)); ground.setWorldTransform(this.tr);
    ground.setFriction(0.7); ground.setRestitution(0.6);
    this.world.addRigidBody(ground);

    this.box = new A.btBoxShape(this._vec(S * K / 2, S * K / 2, S * K / 2));
    this.box.setMargin(0.015);                   // keeps a resting cube's bounding box inside its own cell
    this.box.calculateLocalInertia(1, this.unit);
    this.bodies = [];
    this.rest = new Map();                       // cell -> resting cube indices
    this.pending = []; this.pendingAt = 0;       // cubes that lost their support while the live budget was full
    this.mass = 1;

    this.sphere = new A.btSphereShape(BALL_R * K);
    this.balls = [];
    for (let i = 0; i < 3; i++) {
      const b = this._body(this.sphere, 1);
      b.setFriction(0.5); b.setRestitution(0.5); b.setDamping(0.0, 0.3);
      b.setCcdMotionThreshold(BALL_R * K); b.setCcdSweptSphereRadius(BALL_R * K * 0.6);
      this.balls.push({ body: b, live: false, mass: 1, pos: new Float32Array(3), quat: new Float32Array([0, 0, 0, 1]), vel: new Float32Array(3) });
    }
    this.nextBall = 0;
    this.acc = 0;
    this.nLive = 0; this.nRest = 0; this.manifolds = 0; this.failed = null;
    this.stats = { live: 0, left: 0, far: 0, waiting: 0 };
    this._ensure(opt.capacity || 64);
    this.off = this._findOffsets();
  }

  Sim.prototype._vec = function (x, y, z) { this.v.setValue(x, y, z); return this.v; };
  Sim.prototype._body = function (shape, mass) {
    const A = this.A, inertia = this.v2;
    inertia.setValue(0, 0, 0);
    if (mass > 0) shape.calculateLocalInertia(mass, inertia);
    const info = new A.btRigidBodyConstructionInfo(mass, null, shape, inertia);
    const b = new A.btRigidBody(info);
    A.destroy(info);
    return b;
  };

  // The engine's tunables are not all reachable through its interface, so locate them inside the world
  // object by the default values that surround them, and leave everything alone if the layout differs.
  Sim.prototype._tune = function (iters) {
    const A = this.A, out = { solver: false, flagAt: 0 };
    if (!A.HEAP32 || !A.HEAPF32 || !A.HEAPU8 || !A.getPointer) return out;
    const base = A.getPointer(this.world) >> 2, F = A.HEAPF32, I = A.HEAP32;
    const near = (a, b) => Math.abs(a - b) < 1e-4;
    let at = -1, hits = 0;
    for (let o = 8; o < 200; o++) {
      const p = base + o;
      if (near(F[p], 0.6) && near(F[p + 1], 1) && near(F[p + 2], 0.3) && I[p + 5] === 10 && near(F[p + 8], 0.2) && near(F[p + 9], 0.8) && I[p + 11] === 1 && near(F[p + 12], -0.04)) { at = p; hits++; }
    }
    if (hits !== 1) return out;
    I[at + 5] = iters;                           // solver iterations
    F[at + 12] = -0.006 * K;                     // fix overlaps by position instead of adding bounce
    out.solver = true;
    // Just before the solver settings sit: broadphase pointer, debug drawer (none), the switch, three unused pointers.
    if (I[at - 6] === A.getPointer(this.broadphase) && I[at - 5] === 0 && (I[at - 4] & 255) === 1 && I[at - 3] === 0 && I[at - 2] === 0 && I[at - 1] === 0) out.flagAt = (at - 4) << 2;
    return out;
  };

  // Where a body keeps its transform and velocities, found by writing recognisable values into one body.
  // Reading these straight from the heap is several times cheaper than going through the bindings.
  Sim.prototype._findOffsets = function () {
    const A = this.A;
    if (!A.HEAPF32 || !A.getPointer || !this.bodies.length) return null;
    const b = this.bodies[0], F = A.HEAPF32, p = A.getPointer(b) >> 2;
    this.tr.setIdentity(); this.tr.setOrigin(this._vec(11.5, -7.25, 3.125)); b.setWorldTransform(this.tr);
    b.setLinearVelocity(this._vec(1.25, -2.5, 3.75)); b.setAngularVelocity(this._vec(0.375, 1.625, -2.875));
    const find = (x, y, z) => { let at = -1, hits = 0; for (let o = 0; o < 220; o++) if (F[p + o] === x && F[p + o + 1] === y && F[p + o + 2] === z) { at = o; hits++; } return hits === 1 ? at : -1; };
    const org = find(11.5, -7.25, 3.125), lv = find(1.25, -2.5, 3.75), av = find(0.375, 1.625, -2.875);
    let ok = org >= 12 && lv > 0 && av > 0;
    if (ok) for (let k = 0; k < 12; k++) ok = ok && F[p + org - 12 + k] === (k === 0 || k === 5 || k === 10 ? 1 : 0);
    this.tr.setIdentity(); b.setWorldTransform(this.tr);
    b.setLinearVelocity(this.zero); b.setAngularVelocity(this.zero);
    return ok ? { tr: (org - 12) << 2, lv: lv << 2, av: av << 2 } : null;
  };

  // ---- the pool of cube bodies ------------------------------------------------
  Sim.prototype._ensure = function (n) {
    if (n <= this.cap) return;
    const A = this.A, old = this.cap, cap = Math.max(n, Math.ceil(old * 1.25));
    const grow = (a, Type, per) => { const b = new Type(cap * (per || 1)); if (a) b.set(a); return b; };
    this.state = grow(this.state, Uint8Array);
    this.inWorld = grow(this.inWorld, Uint8Array);
    this.queued = grow(this.queued, Uint8Array);
    this.inPlace = grow(this.inPlace, Uint8Array);   // resting, but still in its place in the figure
    this.touched = grow(this.touched, Uint8Array);   // pose changed since the renderer last copied it
    this.grounded = grow(this.grounded, Uint8Array);
    this.home = grow(this.home, Float32Array, 3);
    this.pos = grow(this.pos, Float32Array, 3);
    this.vel = grow(this.vel, Float32Array, 3);
    this.rot = grow(this.rot, Float32Array, 9);      // rotation matrix, row by row
    this.calm = grow(this.calm, Float32Array);
    this.still = grow(this.still, Float32Array);     // time since the cube last travelled
    this.anchor = grow(this.anchor, Float32Array, 3);
    this.spot = grow(this.spot, Float32Array, 3);
    this.since = grow(this.since, Float32Array);
    this.load = grow(this.load, Float32Array);       // how many cubes rest on this one in the figure
    this.restKey = grow(this.restKey, Float64Array);
    this.live = grow(this.live, Int32Array);         // indices of live (dynamic) cubes
    this.liveAt = grow(this.liveAt, Int32Array);
    this.ptrs = grow(this.ptrs, Int32Array);
    for (let i = old; i < cap; i++) {
      const b = this._body(this.box, 1);
      b.setFriction(0.55); b.setRestitution(0.3); b.setDamping(0.0, 0.05);
      this.bodies.push(b);
      this.ptrs[i] = A.getPointer(b);
      this.liveAt[i] = -1;
      this.rot[i * 9] = this.rot[i * 9 + 4] = this.rot[i * 9 + 8] = 1;
    }
    this.cap = cap;
    this._budget();
  };
  // How many cubes may move at once before the engine's fixed heap would run out.
  Sim.prototype._room = function (n) {
    return Math.max(4000, (this.heapBytes * 0.92 - BYTES_FIXED - Math.max(this.cap, n) * BYTES_PER_CUBE) / BYTES_PER_MANIFOLD);
  };
  Sim.prototype._budget = function () {
    const room = this._room(0);
    this.manifoldCap = Math.floor(room * 0.9);    // above this nothing new is set in motion
    this.purgeAt = Math.floor(room * 0.3);        // above this a cube drops its contact records when it comes to rest
    this.liveCap = this.roomFor(0);
  };
  // how many cubes could move at once in a figure of n cubes
  Sim.prototype.roomFor = function (n) { return Math.max(200, Math.floor(this._room(n) * 0.6 / MANIFOLDS_PER_LIVE)); };

  Sim.prototype._pin = function (b) {
    b.setLinearVelocity(this.zero); b.setAngularVelocity(this.zero);
    b.setMassProps(0, this.zero);                 // also flags the body static
    b.forceActivationState(2);                    // asleep: pinned neighbours skip collision work
  };
  Sim.prototype._unpin = function (b, vy) {
    b.setMassProps(this.mass, this.cubeInertia);
    b.updateInertiaTensor();
    b.setLinearVelocity(this._vec(0, vy * K, 0)); b.setAngularVelocity(this.zero);
    b.forceActivationState(4);                    // live, and never put to sleep by Bullet
  };

  // ---- building -----------------------------------------------------------
  Sim.prototype.build = function (pts, mass) {
    const n = pts.length, A = this.A, world = this.world;
    this._ensure(n);
    this.mass = mass;
    this.box.calculateLocalInertia(mass, this.cubeInertia);
    for (const ball of this.balls) if (ball.live) { world.removeRigidBody(ball.body); ball.live = false; }
    for (let i = this.cap - 1; i >= n; i--) {     // cubes this figure does not use leave the world
      if (!this.inWorld[i]) continue;
      world.removeRigidBody(this.bodies[i]);
      this.bodies[i].setMassProps(1, this.unit);  // a body must be dynamic when it joins again
      this.inWorld[i] = 0; this.liveAt[i] = -1; this.state[i] = HOME;
    }
    for (let i = 0; i < n; i++) {
      const b = this.bodies[i];
      const x = pts[i][0], y = pts[i][1] * S, z = pts[i][2];
      this.home[i * 3] = this.pos[i * 3] = x; this.home[i * 3 + 1] = this.pos[i * 3 + 1] = y; this.home[i * 3 + 2] = this.pos[i * 3 + 2] = z;
      const r = i * 9;
      this.rot[r] = this.rot[r + 4] = this.rot[r + 8] = 1;
      this.rot[r + 1] = this.rot[r + 2] = this.rot[r + 3] = this.rot[r + 5] = this.rot[r + 6] = this.rot[r + 7] = 0;
      this.tr.setIdentity(); this.tr.setOrigin(this._vec(x * K, y * K, z * K));
      b.setCenterOfMassTransform(this.tr);
      if (!this.inWorld[i]) { world.addRigidBody(b); this.inWorld[i] = 1; }   // joins at its place, never in a heap at the origin
      this._pin(b);
      this.state[i] = HOME; this.calm[i] = 0; this.liveAt[i] = -1; this.touched[i] = 1; this.queued[i] = 0; this.inPlace[i] = 0;
      this.vel[i * 3] = this.vel[i * 3 + 1] = this.vel[i * 3 + 2] = 0;
    }
    this.n = n;
    this.nLive = 0; this.nRest = 0; this.rest.clear();
    this.pending.length = 0; this.pendingAt = 0;
    if (this.flagAt) A.HEAPU8[this.flagAt] = 1;   // one step in which every bounding box follows its body
    world.stepSimulation(1 / HZ, 0);
    if (this.flagAt) A.HEAPU8[this.flagAt] = 0;
    this._buildSupport(pts);
    this._buildGrid();
    this.acc = 0;
    this.manifolds = this.dispatcher.getNumManifolds();
    this.stats = { live: 0, left: 0, far: 0, waiting: 0 };
  };

  // who rests on whom, and where the contact patch sits under each cube
  Sim.prototype._buildSupport = function (pts) {
    const n = pts.length, cells = new Map();
    const key = (k, cx, cz) => (k * 4096 + cx + 2048) * 4096 + cz + 2048;
    for (let i = 0; i < n; i++) {
      const c = key(Math.round(pts[i][1] - 0.5), Math.floor(pts[i][0]), Math.floor(pts[i][2]));
      const cell = cells.get(c);
      if (cell) cell.push(i); else cells.set(c, [i]);
    }
    this.sup = new Array(n); this.dep = new Array(n);
    for (let i = 0; i < n; i++) { this.sup[i] = []; this.dep[i] = []; }
    for (let i = 0; i < n; i++) {
      const k = Math.round(pts[i][1] - 0.5), cx = Math.floor(pts[i][0]), cz = Math.floor(pts[i][2]);
      this.grounded[i] = k === 0 ? 1 : 0;
      if (k === 0) continue;
      for (let ax = cx - 1; ax <= cx + 1; ax++) for (let az = cz - 1; az <= cz + 1; az++) {
        const cell = cells.get(key(k - 1, ax, az));
        if (!cell) continue;
        for (const j of cell) {
          const dx = pts[j][0] - pts[i][0], dz = pts[j][2] - pts[i][2];
          if (Math.abs(dx) >= 0.95 || Math.abs(dz) >= 0.95) continue;
          const x0 = Math.max(-0.5, dx - 0.5), x1 = Math.min(0.5, dx + 0.5), z0 = Math.max(-0.5, dz - 0.5), z1 = Math.min(0.5, dz + 0.5);
          const ang = [];
          if (x0 * x0 + z0 * z0 > 1e-6) ang.push(Math.atan2(z0, x0));
          if (x1 * x1 + z0 * z0 > 1e-6) ang.push(Math.atan2(z0, x1));
          if (x1 * x1 + z1 * z1 > 1e-6) ang.push(Math.atan2(z1, x1));
          if (x0 * x0 + z1 * z1 > 1e-6) ang.push(Math.atan2(z1, x0));
          this.sup[i].push({ j, ang });
          this.dep[j].push(i);
        }
      }
    }
    // weight carried by each cube, counted in cubes: work down from the top, sharing each cube among its seats
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => pts[b][1] - pts[a][1]);
    this.load.fill(0, 0, n);
    for (const i of order) {
      const m = this.sup[i].length;
      if (!m) continue;
      const share = (1 + this.load[i]) / m;
      for (const s of this.sup[i]) this.load[s.j] += share;
    }
  };

  // cubes in the figure never move while HOME, so a fixed grid finds the ones near a moving body
  Sim.prototype._buildGrid = function () {
    const n = this.n, h = this.home;
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) {
      x0 = Math.min(x0, h[i * 3]); x1 = Math.max(x1, h[i * 3]);
      y0 = Math.min(y0, h[i * 3 + 1]); y1 = Math.max(y1, h[i * 3 + 1]);
      z0 = Math.min(z0, h[i * 3 + 2]); z1 = Math.max(z1, h[i * 3 + 2]);
    }
    const g = this.g = { x0: Math.floor(x0), y0: Math.floor(y0), z0: Math.floor(z0) };
    g.nx = Math.floor(x1) - g.x0 + 1; g.ny = Math.floor(y1) - g.y0 + 1; g.nz = Math.floor(z1) - g.z0 + 1;
    g.head = new Int32Array(g.nx * g.ny * g.nz).fill(-1);
    g.next = new Int32Array(n).fill(-1);
    for (let i = 0; i < n; i++) {
      const c = (Math.floor(h[i * 3]) - g.x0) + g.nx * ((Math.floor(h[i * 3 + 1]) - g.y0) + g.ny * (Math.floor(h[i * 3 + 2]) - g.z0));
      g.next[i] = g.head[c]; g.head[c] = i;
    }
  };

  Sim.prototype._supported = function (i) {
    if (this.grounded[i]) return true;
    const angs = this._angs || (this._angs = []);
    angs.length = 0;
    for (const s of this.sup[i]) if (this._holds(s.j)) for (const a of s.ang) angs.push(a);
    if (angs.length < 3) return false;
    angs.sort((a, b) => a - b);
    let gap = angs[0] + 2 * Math.PI - angs[angs.length - 1];
    for (let k = 1; k < angs.length; k++) gap = Math.max(gap, angs[k] - angs[k - 1]);
    return gap < Math.PI - 0.06;                  // centre of mass strictly over the patches
  };
  Sim.prototype._holds = function (j) {
    const st = this.state[j];
    if (st === HOME) return true;
    if (st === REST) return this.inPlace[j] === 1; // settled where it stood: still a seat for what is on it
    if (st !== LOOSE) return false;
    return this.vel[j * 3 + 1] > -2.5;            // live but in place and not dropping away
  };

  // ---- state changes --------------------------------------------------------
  Sim.prototype._full = function () { return this.nLive >= this.liveCap || this.manifolds > this.manifoldCap; };
  Sim.prototype._goLive = function (i, vy, to) {
    this._unpin(this.bodies[i], vy);
    this.state[i] = to; this.calm[i] = 0; this.still[i] = 0;
    this.anchor[i * 3] = this.spot[i * 3] = this.pos[i * 3]; this.anchor[i * 3 + 1] = this.spot[i * 3 + 1] = this.pos[i * 3 + 1]; this.anchor[i * 3 + 2] = this.spot[i * 3 + 2] = this.pos[i * 3 + 2];
    this.since[i] = 0;
    this.vel[i * 3] = 0; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = 0;
    this.liveAt[i] = this.nLive; this.live[this.nLive++] = i;
  };
  Sim.prototype._goStatic = function (i, to) {
    const b = this.bodies[i];
    if (this.manifolds > this.purgeAt) {          // memory is filling up: joining afresh drops this cube's contact records
      this.world.removeRigidBody(b); this.world.addRigidBody(b);
    }
    this._pin(b);
    this.state[i] = to;
    this.vel[i * 3] = this.vel[i * 3 + 1] = this.vel[i * 3 + 2] = 0;
    const at = this.liveAt[i], last = this.live[--this.nLive];
    this.live[at] = last; this.liveAt[last] = at; this.liveAt[i] = -1;
  };
  // wait: the cube has lost its support and must come down as soon as the budget allows
  Sim.prototype._release = function (i, vy, wait) {
    if (this.state[i] !== HOME) return false;
    if (this._full()) {
      if (wait && !this.queued[i]) { this.queued[i] = 1; this.pending.push(i); }
      return false;
    }
    this._goLive(i, vy || 0, LOOSE);
    return true;
  };

  Sim.prototype._restKeyOf = function (i) {
    const p = this.pos;
    return (Math.floor(p[i * 3] / CELL) + 4096) + (Math.floor(p[i * 3 + 1] / CELL) + 64) * 8192 + (Math.floor(p[i * 3 + 2] / CELL) + 4096) * 8192 * 256;
  };
  Sim.prototype._layDown = function (i, inPlace) {
    this._goStatic(i, REST);
    this.inPlace[i] = inPlace ? 1 : 0;
    const key = this.restKey[i] = this._restKeyOf(i);
    let cell = this.rest.get(key); if (!cell) this.rest.set(key, cell = []);
    cell.push(i); this.nRest++;
  };
  Sim.prototype._pickUp = function (i) {
    if (this.state[i] !== REST || this._full()) return;
    const cell = this.rest.get(this.restKey[i]);
    cell[cell.indexOf(i)] = cell[cell.length - 1]; cell.pop(); this.nRest--;
    this._goLive(i, 0, this.inPlace[i] ? LOOSE : FLY);
    this.inPlace[i] = 0;
  };

  // cube i stopped carrying: everything that rested only on it comes down with it
  Sim.prototype._drop = function (i) {
    const stack = this._stack || (this._stack = []);
    stack.length = 0; stack.push(i);
    while (stack.length) {
      const s = stack.pop();
      const vy = Math.min(0, this.vel[s * 3 + 1]);
      for (const d of this.dep[s]) {
        if (this.state[d] !== HOME || this._supported(d)) continue;
        if (this._release(d, vy, true) && vy <= -2.5) stack.push(d);   // already falling: its own load follows at once
      }
    }
  };

  // Resting cubes within reach r of a point are picked up again. With `above`, only those lying higher:
  // a cube that is merely settling must not be left hanging over, but it cannot shove its neighbours.
  Sim.prototype._wakeRestNear = function (px, py, pz, r, above) {
    const p = this.pos, r2 = r * r;
    const x0 = Math.floor((px - r) / CELL), x1 = Math.floor((px + r) / CELL), y0 = Math.floor((py - r) / CELL), y1 = Math.floor((py + r) / CELL), z0 = Math.floor((pz - r) / CELL), z1 = Math.floor((pz + r) / CELL);
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const cell = this.rest.get((x + 4096) + (y + 64) * 8192 + (z + 4096) * 8192 * 256);
      if (!cell) continue;
      for (let k = cell.length - 1; k >= 0; k--) {
        const i = cell[k], dx = p[i * 3] - px, dy = p[i * 3 + 1] - py, dz = p[i * 3 + 2] - pz;
        if (above && dy < 0.4) continue;
        if (dx * dx + dy * dy + dz * dz < r2) this._pickUp(i);
      }
    }
  };

  // release the standing cubes a fast body is about to reach, plus those its momentum can shift
  Sim.prototype._wakeAhead = function (px, py, pz, vx, vy, vz, radius, m, dt) {
    const sp = Math.hypot(vx, vy, vz);
    const ux = vx / sp, uy = vy / sp, uz = vz / sp;
    const reach = radius + 0.87 + sp * dt * 1.3;
    const g = this.g, h = this.home, state = this.state, load = this.load;
    const grip = m * sp / (LOCK * this.mass);       // the blow frees cubes for which 1 + 2·load is below this
    const cx0 = Math.max(0, Math.floor(px - reach) - g.x0), cx1 = Math.min(g.nx - 1, Math.floor(px + reach) - g.x0);
    const cy0 = Math.max(0, Math.floor(py - reach) - g.y0), cy1 = Math.min(g.ny - 1, Math.floor(py + reach) - g.y0);
    const cz0 = Math.max(0, Math.floor(pz - reach) - g.z0), cz1 = Math.min(g.nz - 1, Math.floor(pz + reach) - g.z0);
    if (cx0 > cx1 || cy0 > cy1 || cz0 > cz1) return;
    const side = (radius + 0.75) * (radius + 0.75);
    let first = -1, firstD = 1e9;
    for (let z = cz0; z <= cz1; z++) for (let y = cy0; y <= cy1; y++) for (let x = cx0; x <= cx1; x++) {
      for (let i = g.head[x + g.nx * (y + g.ny * z)]; i >= 0; i = g.next[i]) {
        if (state[i] !== HOME || 1 + 2 * load[i] > grip) continue;
        const dx = h[i * 3] - px, dy = h[i * 3 + 1] - py, dz = h[i * 3 + 2] - pz;
        const along = dx * ux + dy * uy + dz * uz;
        if (along < -0.6 || along > reach) continue;
        if (dx * dx + dy * dy + dz * dz - along * along > side) continue;
        this._release(i, 0);
        if (along < firstD) { firstD = along; first = i; }
      }
    }
    if (first < 0) return;
    const push = Math.min(7, 0.62 * Math.cbrt(m * sp / (this.mass * 4)));   // cubes this momentum can move at 0.4 m/s
    if (push <= 1) return;
    const qx = h[first * 3] + ux * push * 0.55, qy = h[first * 3 + 1] + uy * push * 0.55, qz = h[first * 3 + 2] + uz * push * 0.55, p2 = push * push;
    const bx0 = Math.max(0, Math.floor(qx - push) - g.x0), bx1 = Math.min(g.nx - 1, Math.floor(qx + push) - g.x0);
    const by0 = Math.max(0, Math.floor(qy - push) - g.y0), by1 = Math.min(g.ny - 1, Math.floor(qy + push) - g.y0);
    const bz0 = Math.max(0, Math.floor(qz - push) - g.z0), bz1 = Math.min(g.nz - 1, Math.floor(qz + push) - g.z0);
    for (let z = bz0; z <= bz1; z++) for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      for (let i = g.head[x + g.nx * (y + g.ny * z)]; i >= 0; i = g.next[i]) {
        if (state[i] !== HOME || 1 + 2 * load[i] > grip) continue;
        const dx = h[i * 3] - qx, dy = h[i * 3 + 1] - qy, dz = h[i * 3 + 2] - qz;
        if (dx * dx + dy * dy + dz * dz < p2) this._release(i, 0);
      }
    }
  };

  // ---- the ball -------------------------------------------------------------
  Sim.prototype.throwBall = function (pos, vel, mass) {
    const ball = this.balls[this.nextBall]; this.nextBall = (this.nextBall + 1) % this.balls.length;
    const b = ball.body;
    if (ball.live) this.world.removeRigidBody(b);
    this.v2.setValue(0, 0, 0);
    this.sphere.calculateLocalInertia(mass, this.v2);
    b.setMassProps(mass, this.v2); b.updateInertiaTensor();
    this.tr.setIdentity(); this.tr.setOrigin(this._vec(pos[0] * K, pos[1] * K, pos[2] * K));
    b.setCenterOfMassTransform(this.tr);
    b.setLinearVelocity(this._vec(vel[0] * K, vel[1] * K, vel[2] * K)); b.setAngularVelocity(this.zero);
    this.world.addRigidBody(b); b.forceActivationState(4);
    ball.live = true; ball.mass = mass;
    ball.pos.set(pos); ball.vel.set(vel); ball.quat.set([0, 0, 0, 1]);
    return ball;
  };

  // ---- stepping ---------------------------------------------------------------
  // Advance by dt seconds of real time in fixed 1/120 s steps, at most maxSteps of them.
  // Time that does not fit is dropped, so an overloaded device shows slow motion
  // instead of stalling, and the outcome never depends on how fast the device is.
  Sim.prototype.advance = function (dt, maxSteps) {
    if (this.failed) return 0;
    this.acc += dt;
    let k = 0;
    try {
      while (k < maxSteps && this.acc >= 1 / HZ - 1e-9) { this._step(1 / HZ); this.acc -= 1 / HZ; k++; }
    } catch (e) { this.failed = e || true; }      // the engine ran out of its fixed memory and cannot go on
    if (this.acc > 1 / HZ) this.acc = 0;
    return k / HZ;
  };
  Sim.prototype.busy = function () {
    if (this.failed) return false;
    if (this.nLive || this.pendingAt < this.pending.length) return true;
    for (const b of this.balls) if (b.live && Math.hypot(b.vel[0], b.vel[1], b.vel[2]) > 0.3) return true;
    return false;
  };

  Sim.prototype._step = function (h) {
    const state = this.state, pos = this.pos, vel = this.vel, live = this.live, home = this.home, rot = this.rot, anchor = this.anchor, spot = this.spot;
    const F = this.A.HEAPF32, off = this.off, ptrs = this.ptrs, bodies = this.bodies;
    // 0. cubes that have been waiting for room come down now
    while (this.pendingAt < this.pending.length && !this._full()) {
      const i = this.pending[this.pendingAt++]; this.queued[i] = 0;
      if (state[i] === HOME && !this._supported(i)) this._goLive(i, 0, LOOSE);
    }
    if (this.pendingAt >= this.pending.length) { this.pending.length = 0; this.pendingAt = 0; }
    // 1. look ahead of everything fast
    for (const ball of this.balls) {
      if (!ball.live) continue;
      const sp = Math.hypot(ball.vel[0], ball.vel[1], ball.vel[2]);
      if (sp >= 3) this._wakeAhead(ball.pos[0], ball.pos[1], ball.pos[2], ball.vel[0], ball.vel[1], ball.vel[2], BALL_R, ball.mass, h);
      if (this.nRest && sp >= 1.5) this._wakeRestNear(ball.pos[0], ball.pos[1], ball.pos[2], BALL_R + 0.9 + sp * h * 1.3);
    }
    for (let k = this.nLive - 1; k >= 0; k--) {
      const i = live[k], vx = vel[i * 3], vy = vel[i * 3 + 1], vz = vel[i * 3 + 2], s2 = vx * vx + vy * vy + vz * vz;
      if (s2 > 36 && state[i] === FLY) this._wakeAhead(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], vx, vy, vz, 0.5, this.mass, h);
      if (this.nRest && s2 > WAKE_ALL2) this._wakeRestNear(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], 1.72 + Math.sqrt(s2) * h, false);
    }
    // 2. dynamics
    this.world.stepSimulation(h, 0);
    this.manifolds = this.dispatcher.getNumManifolds();
    // 3. read back, air drag, bookkeeping
    let far = this.stats.far;
    for (let k = this.nLive - 1; k >= 0; k--) {
      const i = live[k], r = i * 9;
      let x, y, z, vx, vy, vz, a2, lv = 0, av = 0, b = null;
      if (off) {
        const p = ptrs[i], q = (p + off.tr) >> 2;
        rot[r] = F[q]; rot[r + 1] = F[q + 1]; rot[r + 2] = F[q + 2];
        rot[r + 3] = F[q + 4]; rot[r + 4] = F[q + 5]; rot[r + 5] = F[q + 6];
        rot[r + 6] = F[q + 8]; rot[r + 7] = F[q + 9]; rot[r + 8] = F[q + 10];
        x = F[q + 12] * INV; y = F[q + 13] * INV; z = F[q + 14] * INV;
        lv = (p + off.lv) >> 2; av = (p + off.av) >> 2;
        vx = F[lv] * INV; vy = F[lv + 1] * INV; vz = F[lv + 2] * INV;
        a2 = F[av] * F[av] + F[av + 1] * F[av + 1] + F[av + 2] * F[av + 2];
      } else {
        b = bodies[i];
        const t = b.getWorldTransform(), o = t.getOrigin(), q = t.getRotation();
        x = o.x() * INV; y = o.y() * INV; z = o.z() * INV;
        const qx = q.x(), qy = q.y(), qz = q.z(), qw = q.w();
        rot[r] = 1 - 2 * (qy * qy + qz * qz); rot[r + 1] = 2 * (qx * qy - qz * qw); rot[r + 2] = 2 * (qx * qz + qy * qw);
        rot[r + 3] = 2 * (qx * qy + qz * qw); rot[r + 4] = 1 - 2 * (qx * qx + qz * qz); rot[r + 5] = 2 * (qy * qz - qx * qw);
        rot[r + 6] = 2 * (qx * qz - qy * qw); rot[r + 7] = 2 * (qy * qz + qx * qw); rot[r + 8] = 1 - 2 * (qx * qx + qy * qy);
        const l = b.getLinearVelocity(); vx = l.x() * INV; vy = l.y() * INV; vz = l.z() * INV;
        const a = b.getAngularVelocity(), ax = a.x(), ay = a.y(), az = a.z();
        a2 = ax * ax + ay * ay + az * az;
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; this.touched[i] = 1;
      const sp = Math.sqrt(vx * vx + vy * vy + vz * vz);
      let quiet = false, f = 1, fy = 1, fa = 1;
      if (sp < 3) {                             // nearly at rest: bleed off solver jitter
        f = 0.92; fy = vy > 0 ? 0.92 : 1;
        if (a2 < 9) fa = 0.92;
        quiet = sp < 0.9 && a2 < 2.25;
      } else {
        const kd = AIR_CUBE * sp * h / this.mass;
        if (kd > 2e-4) f = fy = 1 / (1 + kd);
      }
      if (f !== 1 || fy !== 1) {
        vx *= f; vy *= fy; vz *= f;
        if (off) { F[lv] = vx * K; F[lv + 1] = vy * K; F[lv + 2] = vz * K; }
        else b.setLinearVelocity(this._vec(vx * K, vy * K, vz * K));
      }
      if (fa !== 1) {
        if (off) { F[av] *= fa; F[av + 1] *= fa; F[av + 2] *= fa; }
        else { const a = b.getAngularVelocity(); b.setAngularVelocity(this._vec(a.x() * fa, a.y() * fa, a.z() * fa)); }
      }
      vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
      const ex = x - anchor[i * 3], ey = y - anchor[i * 3 + 1], ez = z - anchor[i * 3 + 2];
      if (ex * ex + ey * ey + ez * ez > TRAVEL2) {
        anchor[i * 3] = x; anchor[i * 3 + 1] = y; anchor[i * 3 + 2] = z; this.still[i] = 0;
        if (this.nRest) this._wakeRestNear(x, y, z, 1.72, true);    // it has moved on: what lay on it must follow
      } else if ((this.still[i] += h) > STUCK) quiet = true, this.calm[i] = 1;   // only trembling on the spot
      const sx = x - spot[i * 3], sy = y - spot[i * 3 + 1], sz = z - spot[i * 3 + 2];
      if (sx * sx + sy * sy + sz * sz > NEAR2) { spot[i * 3] = x; spot[i * 3 + 1] = y; spot[i * 3 + 2] = z; this.since[i] = 0; }
      else if ((this.since[i] += h) > WEDGED) quiet = true, this.calm[i] = 1;
      const dx = x - home[i * 3], dy = y - home[i * 3 + 1], dz = z - home[i * 3 + 2];
      if (y < -3 || Math.abs(x) > 3900 || Math.abs(z) > 3900) {     // off the floor slab: park it
        if (state[i] === LOOSE) { state[i] = FLY; this.stats.left++; this._drop(i); }
        this._layDown(i);
      } else if (state[i] === LOOSE) {
        if (dx * dx + dy * dy + dz * dz > LEAVE * LEAVE) {
          state[i] = FLY; this.stats.left++; this.calm[i] = 0; this._drop(i);
          if (this.nRest) this._wakeRestNear(x, y, z, 1.75);      // anything lying on it must not be left hanging
        }
        else if (vy <= -2.5) this._drop(i);
        else if (quiet) {
          if ((this.calm[i] += h) > 0.2) {
            if (this._supported(i)) this._goStatic(i, HOME);
            else this._layDown(i, true);            // resting on rubble, not on the figure: nearby motion wakes it
          }
        }
        else this.calm[i] = 0;
      } else {
        const d2 = dx * dx + dz * dz;
        if (d2 > far * far) far = Math.sqrt(d2);
        if (quiet) { if ((this.calm[i] += h) > 0.35) this._layDown(i); }
        else this.calm[i] = 0;
      }
    }
    for (const ball of this.balls) {
      if (!ball.live) continue;
      const b = ball.body, t = b.getWorldTransform(), o = t.getOrigin();
      ball.pos[0] = o.x() * INV; ball.pos[1] = o.y() * INV; ball.pos[2] = o.z() * INV;
      const r = t.getRotation(); ball.quat[0] = r.x(); ball.quat[1] = r.y(); ball.quat[2] = r.z(); ball.quat[3] = r.w();
      if (ball.pos[1] < -3 || Math.hypot(ball.pos[0], ball.pos[2]) > 1500) { this.world.removeRigidBody(b); ball.live = false; continue; }
      const lv = b.getLinearVelocity();
      let vx = lv.x() * INV, vy = lv.y() * INV, vz = lv.z() * INV;
      const sp = Math.hypot(vx, vy, vz);
      if (ball.pos[1] < BALL_R + 0.2 && Math.abs(vy) < 3) {     // rolling resistance, so the ball stops like a real one
        const hs = Math.hypot(vx, vz), f = hs < 0.5 ? 0.8 : Math.max(0, 1 - 12 * h / hs);
        vx *= f; vz *= f;
        const av = b.getAngularVelocity(), ax = av.x() * f, ay = av.y() * f, az = av.z() * f;
        b.setAngularVelocity(this._vec(ax, ay, az));
        b.setLinearVelocity(this._vec(vx * K, vy * K, vz * K));
      } else {
        const kd = AIR_BALL * sp * h / ball.mass;
        if (kd > 2e-4) { const f = 1 / (1 + kd); vx *= f; vy *= f; vz *= f; b.setLinearVelocity(this._vec(vx * K, vy * K, vz * K)); }
      }
      ball.vel[0] = vx; ball.vel[1] = vy; ball.vel[2] = vz;
    }
    this.stats.live = this.nLive; this.stats.far = far; this.stats.waiting = this.pending.length - this.pendingAt;
  };

  Sim.S = S; Sim.BALL_R = BALL_R; Sim.G = G; Sim.HZ = HZ;
  Sim.HOME = HOME; Sim.LOOSE = LOOSE; Sim.FLY = FLY; Sim.REST = REST;
  root.CubeSim = Sim;
  if (typeof module !== 'undefined') module.exports = Sim;
})(typeof window !== 'undefined' ? window : globalThis);
