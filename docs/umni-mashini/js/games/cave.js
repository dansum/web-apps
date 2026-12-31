import { L, E } from '../core/i18n.js';
import { C } from '../core/colors.js';
import { canvas2d } from '../core/canvas.js';
import { rng, newSeed, clamp, r, pct } from '../core/util.js';

export const info = {
  goal: E('Картографирай поне 85% от мината и се върни на базата, преди батерията да свърши.', 'Map at least 85% of the mine and get back to base before the battery runs out.',
    'Постигни пълна карта с малка грешка от одометрията. Затваряй цикли през маяците и се върни с резерв.', 'Get a complete map with low odometry error. Close loops at the beacons and return with charge to spare.'),
  steps: {
    easy: [L('Натисни място, което вече се вижда. Роботът отива там и оглежда с лазера.', 'Tap a place you can already see. The robot drives there and scans with its laser.'), L('Оранжевите точки са <b>граници</b>: зад тях още е тъмно.', 'Orange dots are <b>frontiers</b>: behind them it is still dark.'), L('Следи батерията. Запази заряд за връщане.', 'Watch the battery. Keep enough charge to return.')],
    pro: [L('Избирай цели. Грешката на позицията расте с пътя и размазва картата.', 'Pick targets. Position error grows with distance and smears the map.'), L('Мини през <b>маяк</b> (син), за да се коригира позицията (loop closure).', 'Pass a <b>beacon</b> (blue) to correct the pose (loop closure).'), L('Сравни се с автопилота: той избира граница по полза спрямо път.', 'Compare with the autopilot: it picks frontiers by gain versus distance.')],
  },
  process: {
    easy: [L('След взрив или срутване в мината е опасно за хора. Първо влиза робот, който проверява галериите.', 'After a blast or a rockfall a mine is dangerous for people. A robot goes in first to check the tunnels.'), L('Под земята няма GPS и няма светлина. Роботът „вижда“ с лазер: праща лъч и мери кога се връща.', 'Underground there is no GPS and no light. The robot “sees” with a laser: it sends a beam and measures when it returns.')],
    pro: [L('Автономни роботи и дронове заснемат отработени камери (стоупове) и галерии. Продуктът е облак от точки за обем, стабилност и планиране.', 'Autonomous robots and drones survey mined-out stopes and drifts. The output is a point cloud used for volumes, stability and planning.'), L('Без GNSS позицията идва от одометрия, инерционен блок и съпоставяне на лидарни снимки. Прахът и мокрите стени намаляват обхвата.', 'Without GNSS, the pose comes from odometry, an inertial unit and lidar scan matching. Dust and wet walls shorten the range.')],
  },
  ai: {
    easy: [L('Роботът дели света на квадратчета: свободно, стена или „не знам“. Това е неговата карта.', 'The robot splits the world into squares: free, wall or “don’t know”. That is its map.'), L('Умният избор е къде да отиде, за да научи <b>най-много</b> с <b>най-малко</b> път.', 'The smart choice is where to go to learn <b>the most</b> for <b>the least</b> driving.')],
    pro: [L('Картата е решетка на заетост (occupancy grid). Автопилотът ползва frontier exploration: избира граница с най-голямо очаквано ново знание, намалено според разстоянието по A*.', 'The map is an occupancy grid. The autopilot uses frontier exploration: it picks the frontier with the highest expected information gain, discounted by A* path length.'), L('Дрейфът се натрупва като случайно блуждаене. Затварянето на цикъл свързва сегашната поза с позната и поправя целия път назад.', 'Drift accumulates like a random walk. Loop closure ties the current pose to a known one and corrects the path back in time.')],
  },
  real: {
    easy: L('Робот-кучета и дронове вече обхождат мини, тунели и пещери. Домашната прахосмукачка робот прави същото у вас.', 'Robot dogs and drones already explore mines, tunnels and caves. A robot vacuum does the same in your home.'),
    pro: L('В състезанието DARPA SubT (2018–2021) отбори роботи картографираха тунели и пещери без GPS. Главните проблеми бяха връзката, дрейфът и прахът. Тук съпоставянето е сведено до маяци.', 'In the DARPA SubT Challenge (2018–2021) robot teams mapped tunnels and caves without GPS. The main problems were communications, drift and dust. Here matching is reduced to beacons.'),
  },
  quiz: { q: L('Защо роботът да мине пак през познато място?', 'Why would the robot revisit a known place?'), a: [L('За да поправи грешката в позицията си', 'To correct its position error'), L('За да зареди лазера', 'To recharge the laser'), L('Няма смисъл никога', 'It never makes sense')], ok: 0, why: L('Вярно. Познатото място показва колко се е отклонил.', 'Correct. A known place shows how far it has drifted.') },
};

const W = 60, H = 38, S = 12;
function mine(R) {
  const g = new Uint8Array(W * H).fill(1), dig = (x, y, q) => { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const a = x + i, b = y + j; if (i * i + j * j <= q * q + .5 && a > 0 && b > 0 && a < W - 1 && b < H - 1) g[b * W + a] = 0; } };
  const nodes = [[5, 19]]; for (let i = 0; i < 13; i++) nodes.push([4 + (i % 5) * 12 + R.int(0, 7), 4 + Math.floor(i / 5) * 13 + R.int(0, 6)].map((v, q) => Math.min(v, q ? H - 4 : W - 5)));
  const link = (a, b) => { let [x, y] = a, n = 0; while ((Math.abs(x - b[0]) > 1 || Math.abs(y - b[1]) > 1) && n++ < 300) { if (R() < .3) { x += R.int(-1, 1); y += R.int(-1, 1); } else if (Math.abs(b[0] - x) * R() > Math.abs(b[1] - y) * R()) x += Math.sign(b[0] - x); else y += Math.sign(b[1] - y); x = clamp(x, 2, W - 3); y = clamp(y, 2, H - 3); dig(x, y, 1); } };
  const inT = [nodes[0]], out = nodes.slice(1); while (out.length) { let best = [1e9]; inT.forEach(a => out.forEach((b, j) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < best[0]) best = [d, a, j]; })); const b = out.splice(best[2], 1)[0]; link(best[1], b); inT.push(b); }
  for (let i = 0; i < 4; i++) link(R.pick(nodes), R.pick(nodes)); nodes.forEach((n, i) => dig(n[0], n[1], i % 3 === 0 ? 3 : 2)); return { g, nodes };
}
export function start(ctx) {
  const { ui, pro } = ctx, R = rng(newSeed()), { g: M, nodes } = mine(R), k = canvas2d(ctx, W * S, H * S, L('Карта на мината', 'Map of the mine'));
  const seen = new Uint8Array(W * H), known = new Float32Array(W * H), free = M.reduce((s, v) => s + (v ? 0 : 1), 0), RANGE = pro ? 11 : 13;
  let pos = [...nodes[0]], path = [], bat = 100, err = 0, dist = 0, sumErr = 0, errN = 0, over = false, auto = false, scanT = 0, beams = [], hint = null, moves = 0, wallsErr = [], drift = [0, 0];
  const base = nodes[0], beacons = pro ? [base, nodes[5], nodes[9]].map(b => [...b]) : [base], trail = [[...pos]], cost = pro ? .3 : .27;
  const idx = (x, y) => y * W + x;
  function scan() {
    beams = [];
    for (let a = 0; a < 240; a++) { const q = a / 240 * 6.2832, dx = Math.cos(q) * .5, dy = Math.sin(q) * .5; let x = pos[0] + .5, y = pos[1] + .5, i = 0; for (; i < RANGE * 2; i++) { x += dx; y += dy; const c = idx(x | 0, y | 0); if (!seen[c]) { seen[c] = 1; known[c] = err; } if (M[c]) break; } if (a % 5 === 0) beams.push([x, y]); }
    scanT = .5;
  }
  function route(a, b) { // A* по познати свободни клетки
    const K = idx(...b), s = idx(...a), G = new Map([[s, 0]]), from = new Map(), open = [[0, s]];
    while (open.length) { let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i; const c = open.splice(m, 1)[0][1]; if (c === K) { const p = []; let q = c; while (q !== s) { p.unshift([q % W, q / W | 0]); q = from.get(q); } return p; } const x = c % W, y = c / W | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const n = idx(x + i, y + j); if (M[n] || !seen[n] || (i && j && (M[idx(x + i, y)] || M[idx(x, y + j)]))) continue; const d = G.get(c) + Math.hypot(i, j); if (d < (G.get(n) ?? 1e9)) { G.set(n, d); from.set(n, c); open.push([d + Math.hypot(x + i - b[0], y + j - b[1]), n]); } } }
    return null;
  }
  const flood = () => { const D = new Float32Array(W * H).fill(-1), q = [idx(...pos)]; D[q[0]] = 0; for (let h = 0; h < q.length; h++) { const c = q[h]; for (const d of [1, -1, W, -W]) { const n = c + d; if (D[n] < 0 && !M[n] && seen[n]) { D[n] = D[c] + 1; q.push(n); } } } return D; };
  let fr = [];
  function frontiers() { const D = flood(), f = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const c = idx(x, y); if (D[c] < 0) continue; let u = 0; for (const d of [1, -1, W, -W]) if (!seen[c + d]) u++; if (u) f.push([x, y, D[c]]); }
    const cl = []; f.forEach(p => { const m = cl.find(c => Math.hypot(c.x - p[0], c.y - p[1]) < 4); if (m) { m.n++; if (p[2] < m.d) { m.x = p[0]; m.y = p[1]; m.d = p[2]; } } else cl.push({ x: p[0], y: p[1], d: p[2], n: 1 }); }); fr = cl; }
  // Очаквана полза: колко непознати клетки има наоколо, спрямо пътя дотам
  function bestF() { let b = null; fr.forEach(f => { let u = 0; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = f.x + i, y = f.y + j; if (x > 0 && y > 0 && x < W && y < H && !seen[idx(x, y)]) u++; } const v = u / (f.d + 6); if (!b || v > b.v) b = { ...f, v }; }); return b; }
  const cov = () => { let n = 0; for (let i = 0; i < M.length; i++) if (!M[i] && seen[i]) n++; return n / free; };
  const back = () => { const p = route(pos.map(Math.round), base); return p ? p.length * 1.12 * cost : 0; };
  const st = ui.group().stats([L('Батерия', 'Battery'), L('Карта', 'Mapped'), L('За връщане', 'Needed to return'), pro ? L('Грешка на позицията', 'Pose error') : L('Изминат път', 'Distance')]), bar = ui.bar();
  const g2 = ui.group();
  g2.button(L('💡 Къде би отишъл ИИ?', '💡 Where would the AI go?'), () => { hint = bestF(); if (!hint) ctx.msg(L('Няма повече граници. Върни се на базата.', 'No frontiers left. Return to base.')); else ctx.msg(L('ИИ избира мястото с мигащия кръг: много ново срещу малко път.', 'The AI picks the blinking circle: lots of new space for little driving.')); });
  const bh = g2.button(L('🏠 Връщай се на базата', '🏠 Return to base'), () => { auto = false; ba.label(L('🤖 Пусни автопилота', '🤖 Start autopilot')); go(base); });
  const ba = g2.button(L('🤖 Пусни автопилота', '🤖 Start autopilot'), () => { auto = !auto; used = true; ba.label(auto ? L('✋ Аз карам', '✋ I will drive') : L('🤖 Пусни автопилота', '🤖 Start autopilot')); });
  g2.text(L('С автопилота точките са най-много 60. Гледай как избира и после опитай сам.', 'With the autopilot you get at most 60 points. Watch how it chooses, then try yourself.')); let used = false;
  const bf = g2.button(L('Приключи мисията', 'Finish the mission'), () => end(false), 'primary'); bf.disabled = true;
  function go(t) { if (over) return; const p = route(pos.map(Math.round), t); if (p && p.length) { path = p; moves++; hint = null; } }
  k.click((x, y) => { if (over || path.length) return; const c = [x / S | 0, y / S | 0]; if (c[0] < 0 || c[1] < 0 || c[0] >= W || c[1] >= H) return; if (!seen[idx(...c)]) return ctx.msg(L('Там е тъмно. Избери осветено място.', 'It is dark there. Pick a lit place.')); if (M[idx(...c)]) { let b = null; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = [c[0] + i, c[1] + j], n = idx(...q); if (q[0] > 0 && q[1] > 0 && q[0] < W && q[1] < H && !M[n] && seen[n]) { const d = i * i + j * j; if (!b || d < b[0]) b = [d, q]; } } if (!b) return ctx.msg(L('Това е стена.', 'That is a wall.')); return go(b[1]); } go(c); });
  function end(dead) {
    if (over) return; over = true; const c = cov(), home = Math.hypot(pos[0] - base[0], pos[1] - base[1]) < 2, me = errN ? sumErr / errN : 0;
    let s = clamp((c - .3) / .65, 0, 1) * (pro ? 75 : 85) + (home ? 15 : 0) + (pro ? clamp(1 - me / 1.6, 0, 1) * 10 : 0); if (!home) s *= .6; if (used) s = Math.min(s, 60);
    ctx.msg(dead ? L('Батерията свърши. Роботът остана в тъмното.', 'The battery is empty. The robot is stuck in the dark.') : L('Мисията приключи.', 'Mission complete.'), dead ? 'bad' : 'ok');
    ctx.finish(s, [L(`Картографирани: <b>${pct(c)}</b> от галериите за ${r(dist * 2)} m път.`, `Mapped <b>${pct(c)}</b> of the tunnels in ${r(dist * 2)} m of driving.`), home ? L('Роботът се прибра.', 'The robot made it home.') : L('Роботът не се прибра. Губиш 40% от точките.', 'The robot did not return. You lose 40% of the points.'), ...(pro ? [L(`Средна грешка на картата: ${r(me * 2, 2)} m.`, `Mean map error: ${r(me * 2, 2)} m.`)] : [])]);
  }
  scan(); frontiers(); ctx.msg(L('Натисни осветено място, за да тръгне роботът.', 'Tap a lit place to send the robot.'));
  let acc = 0;
  ctx.loop((dt, t) => {
    if (!over) {
      acc += dt * 13;
      while (acc > 1 && !over) { acc -= 1; if (path.length) { const n = path.shift(), d = Math.hypot(n[0] - pos[0], n[1] - pos[1]); pos = n; trail.push([...n]); dist += d; bat -= d * cost; if (pro) { drift[0] += R.gauss(0, .05) * d; drift[1] += R.gauss(0, .05) * d; err = Math.hypot(...drift); if (beacons.some(b => Math.hypot(b[0] - pos[0], b[1] - pos[1]) < 2.5) && err > .05) { for (let i = 0; i < known.length; i++) if (seen[i]) known[i] *= .35; drift = [0, 0]; err = 0; ctx.msg(L('Маяк! Позицията е поправена, а картата – изправена назад.', 'Beacon! The pose is corrected and the map is straightened.'), 'ok'); } sumErr += err; errN++; }
        if (!path.length || trail.length % 3 === 0) { scan(); if (!path.length) frontiers(); } if (bat <= 0) { bat = 0; end(true); } } else if (auto) { if (bat < back() + 6) { auto = false; go(base); } else { const f = bestF(); if (f) go([f.x, f.y]); else { auto = false; go(base); } } } else acc = 0; }
      const c = cov(), b = back(); st[0].set(pct(bat / 100)); bar.set(bat / 100); st[1].set(pct(c)); st[2].set(pct(b / 100)); st[3].set(pro ? L(`${r(err * 2, 2)} m`, `${r(err * 2, 2)} m`) : L(`${r(dist * 2)} m`, `${r(dist * 2)} m`));
      const home = Math.hypot(pos[0] - base[0], pos[1] - base[1]) < 2; bf.disabled = !home || c < .3; bh.classList.toggle('warn', !home && bat < b + 10);
    }
    k.begin('#0B1220'); const g = k.g;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = idx(x, y); if (!seen[c]) continue; const e = pro ? known[c] : 0, ox = e ? Math.sin(c * 12.9) * e * S * .8 : 0, oy = e ? Math.cos(c * 7.7) * e * S * .8 : 0; g.fillStyle = M[c] ? '#8FA3BF' : '#1F3350'; g.fillRect(x * S + (M[c] ? ox : 0), y * S + (M[c] ? oy : 0), S + .5, S + .5); }
    if (scanT > 0) { scanT -= dt; g.strokeStyle = `rgba(20,191,150,${scanT * .9})`; g.lineWidth = 1; beams.forEach(b => { g.beginPath(); g.moveTo((pos[0] + .5) * S, (pos[1] + .5) * S); g.lineTo(b[0] * S, b[1] * S); g.stroke(); }); }
    k.line(trail.slice(-400).map(p => [(p[0] + .5) * S, (p[1] + .5) * S]), 'rgba(250,150,30,.35)', 2); if (path.length) k.line([pos, ...path].map(p => [(p[0] + .5) * S, (p[1] + .5) * S]), C.orange, 2.5, [5, 5]);
    fr.forEach(f => k.dot((f.x + .5) * S, (f.y + .5) * S, 4.5, C.orange)); if (hint) k.dot((hint.x + .5) * S, (hint.y + .5) * S, 12 + Math.sin(t * 6) * 3, null, '#fff', 3);
    beacons.forEach((b, i) => { if (i && !seen[idx(...b)]) return; k.box(b[0] * S - 5, b[1] * S - 5, S + 10, S + 10, C.sky, 4); k.text(i ? L('маяк', 'beacon') : L('база', 'base'), (b[0] + .5) * S, b[1] * S - 18, { align: 'center', color: '#fff', bold: true }); });
    const x = (pos[0] + .5) * S, y = (pos[1] + .5) * S; k.box(x - 10, y - 8, 20, 16, C.orange, 4, '#fff', 2); k.dot(x, y, 4, '#fff');
  });
}
