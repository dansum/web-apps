// Figure generators. Unit = one cube edge (10 cm). y is up, the ground is y = 0.
// FIGURES[name](n) returns exactly n cube centres [x, y, z], for any n from 20 to 20 000.
// No two cubes overlap, and every cube stands on the ground or on the cubes below it.
(function (root) {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---- figures made of solid columns -------------------------------------------
  // A column is [x, z, height, order] with a real-valued height. fill() scales all heights by one factor so
  // that the whole cubes add up to just under n, then hands the last few cubes to the columns that were
  // closest to gaining one (equal columns in ascending `order`).
  function stretch(n, cols) {
    const count = u => { let c = 0; for (const q of cols) c += Math.floor(q[2] * u + 1e-9); return c; };
    let lo = 0, hi = 1;
    while (count(hi) <= n && hi < 1e6) hi *= 2;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (count(mid) <= n) lo = mid; else hi = mid; }
    return lo;
  }
  function fill(n, cols) {
    const u = stretch(n, cols), hs = cols.map(q => Math.floor(q[2] * u + 1e-9));
    let rest = n - hs.reduce((a, b) => a + b, 0);
    if (rest > 0) {
      const near = cols.map((q, i) => Math.round((q[2] * u - hs[i]) * 1e6));
      const idx = cols.map((q, i) => i).sort((a, b) => near[b] - near[a] || cols[a][3] - cols[b][3]);
      for (let k = 0; rest > 0; k = (k + 1) % idx.length, rest--) hs[idx[k]]++;
    }
    const out = [];
    cols.forEach((q, i) => { for (let j = 0; j < hs[i]; j++) out.push([q[0], j + 0.5, q[1]]); });
    return out;
  }
  // gen(s) lays the figure out at scale s (s = 1 is about a thousand cubes). The footprint grows in whole
  // cubes, so the scale that fits n falls between two footprints: take the one whose heights need less stretching.
  function solve(n, gen) {
    const count = s => { let c = 0; for (const q of gen(s)) c += Math.floor(q[2] + 1e-9); return c; };
    let lo = 0.05, hi = 5;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (count(mid) <= n) lo = mid; else hi = mid; }
    const a = gen(lo), b = gen(hi), ua = stretch(n, a), ub = stretch(n, b);
    return fill(n, ub > 0 && Math.abs(Math.log(ub)) < Math.abs(Math.log(ua || 1e-9)) ? b : a);
  }
  // lattice points inside a circle; the lattice has a cube on the centre when `odd`, a corner otherwise
  function disc(r, odd, f) {
    const o = odd ? 0 : 0.5, m = Math.ceil(r) + 1;
    for (let i = -m; i <= m; i++) for (let k = -m; k <= m; k++) { const x = i + o, z = k + o, d = Math.hypot(x, z); if (d <= r) f(x, z, d); }
  }
  const isOdd = r => Math.round(2 * r) % 2 === 1;
  function square(w, f) { for (let k = 0; k < w; k++) for (let i = 0; i < w; i++) f(i - (w - 1) / 2, k - (w - 1) / 2, i, k); }

  // ---- the statue ---------------------------------------------------------------
  // Rows are described by the x of their cubes. A cube rests on the row below if its centre is over one
  // of those cubes, or if it overlaps cubes on both sides.
  function rests(x, row) {
    let left = false, right = false;
    for (const p of row) {
      const d = p - x;
      if (Math.abs(d) <= 0.44) return true;
      if (d < 0 && d > -0.93) left = true;
      if (d > 0 && d < 0.93) right = true;
    }
    return left && right;
  }
  const spread = (e, o, m) => Array.from({ length: m }, (_, i) => m === 1 ? e + 0.5 : e + 0.5 + i * (o - e - 1) / (m - 1));
  const both = half => half.map(v => -v).reverse().concat(half);
  // The courses that close the gap between two legs (inner edge e, outer edge o) and carry a full row of W cubes.
  function hips(W, lw, e, o) {
    const belt = Array.from({ length: W }, (_, i) => i - (W - 1) / 2), rows = [];
    let prev = both(spread(e, o, lw));
    for (let guard = 0; guard < 14; guard++) {
      if (belt.every(x => rests(x, prev))) return rows;
      let pick = null;
      for (let pass = 0; pass < 2 && !pick; pass++)
        for (const de of [0.4, 0.3, 0.2, 0.1, 0]) for (const dout of [0.4, 0.3, 0.2, 0.1, 0]) {
          if (pick) break;
          const e2 = Math.max(0, e - de), o2 = Math.min(W / 2 + 0.1, o + dout), top = Math.floor(o2 - e2 + 1e-9);
          for (const m of [top, top - 1]) {
            if (m < 1 || pick) continue;
            const half = spread(e2, o2, m), row = both(half);
            if (!row.every(x => rests(x, prev))) continue;
            if (pass === 0 ? belt.every(x => rests(x, row)) : (e2 < e - 0.05 || half[m - 1] + 0.5 > o + 0.05)) pick = { half, row, e: e2, o: half[m - 1] + 0.5 };
          }
        }
      if (!pick) return null;
      rows.push(pick.half); prev = pick.row; e = pick.e; o = pick.o;
    }
    return null;
  }
  const legCache = new Map();
  function legsFor(W) {
    if (legCache.has(W)) return legCache.get(W);
    let found = null;
    const wish = W >= 5 ? clamp(0.17 * W, 0.8, 4.2) : 0.8;
    for (let g = wish; g >= 0.79 && !found; g -= 0.2)
      for (const inset of [0.3, 0.2, 0.1, 0, 0.4]) {
        const lw = Math.floor(W / 2 - inset - g / 2 + 1e-9);
        if (lw < 1) continue;
        const o = W / 2 - inset, e = o - lw, rows = hips(W, lw, e, o);
        if (rows) { found = { lw, e, o, rows }; break; }
      }
    if (!found) { const lw = Math.floor(W / 2), e = W / 2 - lw; found = { lw, e, o: W / 2, rows: hips(W, lw, e, W / 2) || [] }; }
    legCache.set(W, found);
    return found;
  }
  function statueParts(s) {
    const r = v => Math.round(v * s);
    const d = Math.max(1, r(4)), aw = Math.max(1, r(1)), ag = s >= 0.7 ? Math.max(1, r(1)) : 0;
    let tw = Math.max(1, r(4));
    if (tw + 2 * (aw + ag) === 4) tw++;                  // four across leaves no room for a gap between the legs
    const W = tw + 2 * (aw + ag), legs = legsFor(W);
    const lh = Math.max(2, r(14)), th = Math.max(2, r(11)), nt = Math.min(3, r(1.6)), da = Math.max(1, Math.round(d / 2));
    const nw = tw >= 3 ? Math.max(2, Math.round(tw / 2)) : 1, nd = Math.min(d, nw), nh = nw >= 2 ? Math.max(1, r(2)) : 0;
    const hw = nw >= 2 ? nw + 1 : 1, hd = nd >= 2 ? nd + 1 : 1, hh = Math.max(1, r(4));
    let hipCubes = 0;
    for (const row of legs.rows) hipCubes += 2 * row.length * d;
    const count = 2 * legs.lw * (d * lh + nt) + hipCubes + W * d + (tw * d + 2 * aw * da) * th + nw * nd * nh + hw * hd * hh;
    return { s, d, aw, ag, tw, W, legs, lh, th, nt, da, nw, nd, nh, hw, hd, hh, count };
  }
  function statue(n) {
    let p = null;
    for (let s = 3.6; s >= 0.15 && !p; s -= 0.004) {
      const q = statueParts(s), rest = n - q.count;
      if (rest < 0 || (n >= 150 && rest < (q.W + 2) * (q.d + q.nt + 2))) continue;
      p = q;
    }
    if (!p) p = statueParts(0.15);
    // body sizes come in coarse steps: spend what the plinth does not need on longer legs, torso and head
    const need = n >= 150 ? (p.W + 2) * (p.d + p.nt + 2) : 0, grow = [['lh', 2 * p.legs.lw * p.d], ['th', p.tw * p.d + 2 * p.aw * p.da], ['hh', p.hw * p.hd]];
    const limit = { lh: Math.ceil(p.lh * 1.3), th: Math.ceil(p.th * 1.3), hh: Math.ceil(p.hh * 1.3) };
    for (let grown = true; grown;) {
      grown = false;
      for (const [key, cost] of grow) if (p[key] < limit[key] && n - p.count - cost >= need) { p[key]++; p.count += cost; grown = true; }
    }
    const out = [], row = (xs, y, zs) => { for (const x of xs) for (const z of zs) out.push([x, y + 0.5, z]); };
    const line = (m, c, pitch) => Array.from({ length: m }, (_, i) => c + (i - (m - 1) / 2) * (pitch || 1));
    // plinth, and a step in front of it for the cubes that are left over
    let rest = n - p.count, L = 0;
    const amin = n >= 150 ? p.W + 2 : p.W, bmin = n >= 150 ? p.d + p.nt + 2 : p.d + p.nt;
    let front = bmin / 2, a = amin;
    if (rest >= amin * bmin) {
      L = clamp(Math.round(rest / (1.5 * amin * bmin)), 1, Math.floor(rest / (amin * bmin)));
      const area = Math.floor(rest / L);
      let b = Math.max(bmin, Math.round(Math.sqrt(area * bmin / amin)));
      a = Math.floor(area / b);
      if (a < amin) { b = bmin; a = Math.floor(area / b); }
      for (let j = 0; j < L; j++) row(line(a, 0), j, line(b, 0));
      rest -= a * b * L; front = b / 2;
    }
    for (let j = 0; rest > 0; j++) { const m = Math.min(rest, a); row(line(m, 0), 0, [front + 0.5 + j]); rest -= m; }
    // the figure
    const zc = -p.nt / 2, Z = line(p.d, zc), g = p.legs;
    const legX = both(spread(g.e, g.o, g.lw));
    let y = L;
    for (let j = 0; j < p.lh; j++) row(legX, y + j, Z);
    row(legX, y, line(p.nt, zc + p.d / 2 + p.nt / 2));                 // toes
    y += p.lh;
    for (const half of g.rows) row(both(half), y++, Z);                // hips
    row(line(p.W, 0), y++, Z);                                         // belt
    const armX = both(line(p.aw, p.tw / 2 + p.ag + p.aw / 2));
    for (let j = 0; j < p.th; j++) { row(line(p.tw, 0), y + j, Z); row(armX, y + j, line(p.da, zc)); }
    y += p.th;
    for (let j = 0; j < p.nh; j++) row(line(p.nw, 0, p.nw > 1 ? 1 + 0.2 / (p.nw - 1) : 1), y++, line(p.nd, zc, p.nd > 1 ? 1 + 0.2 / (p.nd - 1) : 1));
    for (let j = 0; j < p.hh; j++) row(line(p.hw, 0), y++, line(p.hd, zc));
    return out;
  }

  // outline of a heart: distance from the centre to the edge, by direction
  const heartEdge = (function () {
    const R = new Float32Array(720);
    for (let i = 0; i < 20000; i++) {
      const t = i / 20000 * TAU, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const k = Math.floor(((Math.atan2(y, x) + TAU) % TAU) / TAU * 720) % 720;
      R[k] = Math.max(R[k], Math.hypot(x, y));
    }
    for (let k = 0; k < 1440; k++) if (!R[k % 720]) R[k % 720] = R[(k + 719) % 720];
    return R;
  })();

  const FIGURES = {
    // up to five square tiers, each two cubes narrower than the one below
    tower: n => solve(n, s => {
      const w = Math.max(2, Math.round(7 * s)), H = 44 * s, cols = [];
      const rings = Math.ceil(w / 2), span = Math.max(1, rings - w % 2), tiers = Math.min(5, span);
      square(w, (x, z) => {
        const ring = Math.round((w - 1) / 2 - Math.max(Math.abs(x), Math.abs(z))), tier = Math.min(tiers - 1, Math.floor(ring * tiers / span));
        cols.push([x, z, H * (tiers > 1 ? 0.22 + 0.78 * Math.pow(tier / (tiers - 1), 0.9) : 1), Math.hypot(x, z)]);
      });
      return cols;
    }),

    // square layers, each one cube narrower; what is left over goes into at most four layers that are laid twice
    pyramid(n) {
      let b = 1, total = 1;
      while (total + (b + 1) * (b + 1) <= n) { b++; total += b * b; }
      const rest = n - total, top = Math.min(b, Math.floor(Math.sqrt(rest)));
      let twice = [], score = 1e9;
      for (let a = top; a >= 0; a--) for (let c = Math.min(a, Math.floor(Math.sqrt(rest - a * a))); c >= 0; c--) for (let d = Math.min(c, Math.floor(Math.sqrt(rest - a * a - c * c))); d >= 0; d--) {
        const left = rest - a * a - c * c - d * d, e = Math.round(Math.sqrt(left));
        if (e > d || e * e !== left) continue;
        const parts = [a, c, d, e].filter(v => v > 0), sc = parts.length * 100 - (parts.length ? parts[parts.length - 1] : 0);   // few layers, and no tiny ones
        if (sc < score) { score = sc; twice = parts; }
      }
      const sizes = [];
      for (let k = b; k >= 1; k--) { sizes.push(k); for (const e of twice) if (e === k) sizes.push(k); }
      const out = [];
      sizes.forEach((w, j) => square(w, (x, z) => out.push([x, j + 0.5, z])));
      return out;
    },

    statue,

    cube(n) {
      const w = Math.max(2, Math.round(Math.cbrt(n))), cols = [];
      square(w, (x, z, i, k) => cols.push([x, z, 1, k * w + i]));
      return fill(n, cols);
    },

    // running bond: every course is shifted against the one below
    wall(n) {
      const t = n < 150 ? 1 : n < 4000 ? 2 : 3, L = Math.max(3, Math.round(1.25 * Math.sqrt(n / (1.25 * t)))), out = [];
      for (let j = 0, left = n; left > 0; j++) {
        const m = Math.min(left, L * t), len = Math.ceil(m / t), i0 = Math.floor((L - len) / 2);
        for (let c = 0; c < m; c++) out.push([i0 + Math.floor(c / t) - (L - 1) / 2 + (j % 2 ? 0.2 : -0.2), j + 0.5, c % t - (t - 1) / 2]);
        left -= m;
      }
      return out;
    },

    castle: n => solve(n, s => {
      const W = Math.max(5, Math.round(13 * s)) | 1;                       // odd, so the gate sits in the middle
      const tw = Math.max(1, Math.round(3 * s)), keep = Math.max(1, Math.round(4.6 * s)) | 1, gate = Math.max(0, Math.round(0.8 * s));
      const hw = 6 * s, ht = 10 * s, hk = 13.5 * s, cols = [], half = (W - 1) / 2;
      square(W, (x, z) => {
        const ax = Math.abs(x), az = Math.abs(z), tooth = (Math.round(x + half) + Math.round(z + half)) % 2 === 0 ? 1 : 0;
        const edge = Math.max(ax, az) === half, inTower = ax > half - tw && az > half - tw;
        let h = 0;
        if (inTower) h = ht + ((ax === half || az === half || ax === half - tw + 1 || az === half - tw + 1) ? tooth : 0);
        else if (edge) h = z === half && ax <= gate ? 0 : hw + tooth;
        else if (Math.max(ax, az) <= (keep - 1) / 2 && W >= 7) h = hk + (Math.max(ax, az) === (keep - 1) / 2 ? tooth : 0);
        else if (W < 7 && ax === 0 && az === 0) h = hk;
        if (h > 0) cols.push([x, z, h, Math.atan2(z, x)]);
      });
      return cols;
    }),

    city: n => solve(n, s => {
      const B = clamp(Math.round(2.6 + 1.1 * s), 2, 7), b = Math.max(1, Math.round(3 * s)), pitch = b + Math.max(1, Math.round(s));
      const rand = rng(77), cols = [];
      for (let bi = 0; bi < B; bi++) for (let bk = 0; bk < B; bk++) {
        const cx = (bi - (B - 1) / 2) * pitch, cz = (bk - (B - 1) / 2) * pitch, far = Math.min(1, Math.hypot(bi - (B - 1) / 2, bk - (B - 1) / 2) / (B / 2));
        const r = rand(), h = s * (3 + 16 * r * r) * (1.3 - 0.65 * far), stepped = rand() < 0.5 && b >= 3;
        square(b, (x, z, i, k) => {
          const inner = i > 0 && i < b - 1 && k > 0 && k < b - 1;
          cols.push([cx + x, cz + z, h * (stepped && !inner ? 0.7 : 1), (bi * B + bk) * 100 + k * b + i]);
        });
      }
      return cols;
    }),

    // ten of them, set up as in a bowling lane with the head pin towards the viewer
    pins: n => solve(n, s => {
      const R = Math.max(0.5, 1.75 * s), odd = isOdd(R), neck = Math.max(0.5, 0.42 * R), H = 14.5 * s;
      const pitch = Math.ceil(2 * R + 1.5) + Math.round(0.8 * s), cols = [];
      for (let rw = 0, p = 0; rw < 4; rw++) for (let c = 0; c <= rw; c++, p++) {
        const cx = Math.round((c - rw / 2) * pitch * 2) / 2, cz = Math.round((1.5 - rw) * pitch * 0.87);
        disc(R, odd, (x, z, d) => cols.push([cx + x, cz + z, H * (d <= neck ? 1 : 0.6 + 0.2 * (R - d) / Math.max(0.01, R - neck)), p * 100 + d]));
      }
      return cols;
    }),

    // a flight of steps up to a landing; left-over cubes become a parapet at the back
    stairs(n) {
      const k0 = Math.cbrt(n / 0.53);
      let best = null;
      for (let k = Math.max(2, Math.round(k0) - 3); k <= Math.round(k0) + 3; k++)
        for (let w = Math.max(2, Math.round(0.64 * k) - 2); w <= Math.round(0.64 * k) + 2; w++)
          for (let top = 1; top <= Math.max(1, Math.round(k / 2)); top++) {
            const used = w * (k * (k + 1) / 2 + top * k);
            if (used > n) continue;
            const score = (n - used) + 0.02 * n * (Math.abs(w / k - 0.64) + Math.abs(top / k - 0.33));
            if (!best || score < best.score) best = { k, w, top, used, score };
          }
      if (!best) best = { k: 2, w: 2, top: 1, used: 10 };
      const { k, w, top } = best, depth = k + top, hs = [], out = [];
      for (let j = 0; j < depth; j++) for (let i = 0; i < w; i++) hs.push(Math.min(j, k - 1) + 1);
      for (let rest = n - best.used, c = hs.length - 1; rest > 0; rest--, c = c > 0 ? c - 1 : hs.length - 1) hs[c]++;
      hs.forEach((h, c) => { const i = c % w, j = Math.floor(c / w); for (let y = 0; y < h; y++) out.push([i - (w - 1) / 2, y + 0.5, (depth - 1) / 2 - j]); });
      return out;
    },

    dome: n => solve(n, s => {
      const R = 7.6 * s, cols = [];
      disc(R, isOdd(R), (x, z, d) => cols.push([x, z, Math.sqrt(Math.max(0, R * R - d * d)) + 0.5 + (s > 0.6 && d <= R * 0.16 ? R * 0.28 : 0), d]));
      return cols;
    }),

    // a factory chimney: hollow, with a wall that thins towards the top
    chimney: n => solve(n, s => {
      const Ro = Math.max(1, 4.3 * s), Ri = Ro >= 2.5 ? Ro - Math.max(1.5, 1.9 * s) : 0, top = Ri + Math.max(1.45, 0.9 * s), H = 40 * s, cols = [];
      disc(Ro, isOdd(Ro), (x, z, d) => { if (d > Ri) cols.push([x, z, H * clamp(0.12 + 0.88 * (Ro - d) / Math.max(0.01, Ro - top), 0, 1), d]); });
      return cols;
    }),

    maze: n => solve(n, s => {
      const c = Math.max(2, Math.round(8.5 * s)), cw = s < 0.5 ? 1 : 2, st = cw + 1, G = c * st + 1, half = (G - 1) / 2;
      const open = new Uint8Array(G * G), seen = new Uint8Array(c * c), rand = rng(2024 + c), cols = [];
      const carve = (x0, z0, nx, nz) => { for (let x = x0; x < x0 + nx; x++) for (let z = z0; z < z0 + nz; z++) open[z * G + x] = 1; };
      const stack = [0]; seen[0] = 1; carve(1, 1, cw, cw);
      while (stack.length) {
        const cur = stack[stack.length - 1], cx = cur % c, cz = (cur - cx) / c, ways = [];
        if (cx > 0 && !seen[cur - 1]) ways.push(0);
        if (cx < c - 1 && !seen[cur + 1]) ways.push(1);
        if (cz > 0 && !seen[cur - c]) ways.push(2);
        if (cz < c - 1 && !seen[cur + c]) ways.push(3);
        if (!ways.length) { stack.pop(); continue; }
        const way = ways[Math.floor(rand() * ways.length)], nx = cx + (way === 0 ? -1 : way === 1 ? 1 : 0), nz = cz + (way === 2 ? -1 : way === 3 ? 1 : 0);
        carve(1 + nx * st, 1 + nz * st, cw, cw);
        if (way < 2) carve(1 + Math.max(cx, nx) * st - 1, 1 + cz * st, 1, cw); else carve(1 + cx * st, 1 + Math.max(cz, nz) * st - 1, cw, 1);
        seen[nz * c + nx] = 1; stack.push(nz * c + nx);
      }
      carve(1, G - 1, cw, 1); carve(G - 1 - cw, 0, cw, 1);                 // way in at the front, way out at the back
      const h = 1.3 + 2.2 * s;
      for (let z = 0; z < G; z++) for (let x = 0; x < G; x++) if (!open[z * G + x]) cols.push([x - half, z - half, h, -Math.max(Math.abs(x - half), Math.abs(z - half)) * 10 + Math.atan2(z - half, x - half)]);
      return cols;
    }),

    // lying flat, point towards the viewer, raised in the middle like a cushion
    heart: n => solve(n, s => {
      const k = 0.6 * s, H = 8.2 * s, m = Math.ceil(17.5 * k) + 1, cols = [];
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) {
        const x = i / k, y = (-j - 2 * k) / k, r = Math.hypot(x, y);
        const edge = heartEdge[Math.floor(((Math.atan2(y, x) + TAU) % TAU) / TAU * 720) % 720], rho = r / edge;
        if (rho <= 1) cols.push([i, j, H * (0.3 + 0.7 * Math.sqrt(1 - rho * rho)), r]);
      }
      return cols;
    }),

    rocket: n => solve(n, s => {
      const R = Math.max(0.5, 3.3 * s), Hb = 19 * s, Hn = 9 * s, F = Math.max(1, Math.round(4.2 * s)), Hf = 9.5 * s, ft = s > 1.7 ? 1 : 0, cols = [];
      disc(R, true, (x, z, d) => cols.push([x, z, Hb + Hn * Math.sqrt(Math.max(0, 1 - Math.pow(d / (R + 0.3), 2))), d]));
      for (let a = 0; a < 4; a++) for (let t = -ft; t <= ft; t++) for (let j = 1; j <= F; j++) {
        const r0 = Math.floor(Math.sqrt(Math.max(0, R * R - t * t)) + 1e-9) + j, h = Hf * Math.pow(1 - (j - 0.5) / F, 0.8) + 0.5;
        cols.push(a === 0 ? [r0, t, h, 100 + j] : a === 1 ? [-r0, t, h, 100 + j] : a === 2 ? [t, r0, h, 100 + j] : [t, -r0, h, 100 + j]);
      }
      return cols;
    }),

    // a ramp that winds three times around a hill, like the minaret of Samarra
    spiral: n => solve(n, s => {
      const wr = Math.max(1, Math.round(2.1 * s)), turns = 3, core = 1.2 * wr, R = core + turns * wr, Ht = 3.1 * s, cols = [];
      disc(R, true, (x, z, d) => {
        const a = ((Math.atan2(z, x) + TAU) % TAU) / TAU;
        const h = d <= core ? Ht * (turns + 1) : Ht * (Math.floor((R - d) / wr + a) - a + 1);
        cols.push([x, z, h + 0.6, d]);
      });
      return cols;
    })
  };
  root.FIGURES = FIGURES;
  if (typeof module !== 'undefined') module.exports = FIGURES;
})(typeof window !== 'undefined' ? window : globalThis);
