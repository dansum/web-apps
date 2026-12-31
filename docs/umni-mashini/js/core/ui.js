// Готови части за контролния панел: плъзгачи, бутони, числа, графики.
import { L, set, tr, onLang } from './i18n.js';
import { C } from './colors.js';
export const h = (tag, cls, txt, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined && txt !== null) set(e, txt, html); return e; };
let uid = 0;
export function makeUI(root, ctx) {
  const add = e => (root.appendChild(e), e);
  const ui = {
    root,
    clear() { root.textContent = ''; },
    group(title) { const g = add(h('div', 'grp')); if (title) g.appendChild(h('h3', '', title)); return makeUI(g, ctx); },
    row() { return makeUI(add(h('div', 'row')), ctx); },
    text(t, cls = 'note') { const e = add(h('p', cls, t, true)); return { el: e, set: v => set(e, v, true) }; },
    button(label, fn, kind = '') {
      const b = add(h('button', 'btn ' + kind, label)); b.type = 'button'; b.onclick = () => fn(b);
      b.label = v => set(b, v); return b;
    },
    slider({ label, min, max, step = 1, value, fmt = v => v, help, on }) {
      const w = add(h('label', 'ctl')), l = h('span', 'l'), v = h('span', 'v'), i = h('input');
      l.append(h('span', '', label), v); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = value;
      w.append(l, i); if (help) w.append(h('span', 'h', help));
      const api = { el: w, input: i, get value() { return +i.value; }, set(x) { i.value = x; show(); on && on(+i.value); }, disable(b) { i.disabled = b; } };
      const show = () => set(v, fmt(+i.value)); show();
      i.oninput = () => { show(); on && on(+i.value); };
      return api;
    },
    select({ label, options, value, on }) {
      const w = add(h('label', 'ctl')), s = h('select'); w.append(h('span', 'l', label), s);
      options.forEach(o => { const e = h('option', '', o.l); e.value = o.v; s.append(e); }); s.value = value ?? options[0].v;
      s.onchange = () => on && on(s.value);
      return { el: w, get value() { return s.value; }, set(x) { s.value = x; on && on(x); }, disable(b) { s.disabled = b; } };
    },
    toggle(label, value, on) {
      const w = add(h('label', 'chk')), i = h('input'); i.type = 'checkbox'; i.checked = value; w.append(i, h('span', '', label));
      i.onchange = () => on && on(i.checked); return { el: w, get value() { return i.checked; }, set(b) { i.checked = b; on && on(b); }, disable(b) { i.disabled = b; } };
    },
    stats(labels) {
      const g = add(h('div', 'stats'));
      return labels.map(t => { const s = h('div', 'stat'), b = h('b', '', '–'); s.append(h('span', '', t), b); g.append(s); return { set: v => { if (tr(v) !== b.textContent) set(b, v); }, el: s }; });
    },
    bar() { const b = add(h('div', 'bar')), i = h('i'); b.append(i); return { set: f => { i.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; }, el: b }; },
    table(head, rows, clsFn) {
      const w = add(h('div', 'wide')), t = h('table', 'tbl'); w.append(t);
      const mk = (cells, tag, ri) => { const tr0 = h('tr'); cells.forEach((c, ci) => { const e = h(tag, clsFn && ri >= 0 ? clsFn(ri, ci) || '' : '', c); tr0.append(e); }); t.append(tr0); };
      const fill = rs => { t.textContent = ''; if (head) mk(head, 'th', -1); rs.forEach((x, i) => mk(x, 'td', i)); }; fill(rows);
      return { el: w, set: fill };
    },
    // Линейна графика. series: [{label,color,data:[]}]; draw() я прерисува.
    chart({ title, series, min, max, height = 120, band, x }) {
      if (title) add(h('p', 'note', title));
      const cv = add(h('canvas', 'chart')); cv.style.height = height + 'px'; cv.setAttribute('aria-hidden', 'true');
      if (series.length > 1 || series[0].label) { const lg = add(h('div', 'legend')); series.forEach(s => { const e = h('span'), i = h('i'); i.style.background = s.color; e.append(i, h('span', '', s.label || '')); lg.append(e); }); }
      const api = {
        series, band,
        draw() {
          const W = cv.clientWidth || 300, H = height, k = Math.min(2, devicePixelRatio || 1);
          if (cv.width !== Math.round(W * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
          const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
          let lo = min ?? Infinity, hi = max ?? -Infinity, n = 2;
          series.forEach(s => { n = Math.max(n, s.data.length); s.data.forEach(v => { if (min == null && v < lo) lo = v; if (max == null && v > hi) hi = v; }); });
          if (!isFinite(lo)) lo = 0; if (!isFinite(hi)) hi = 1; if (hi - lo < 1e-9) hi = lo + 1;
          const f = v => { const s = Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(1) : v.toFixed(2); return tr(L(s, s)); };
          const x0 = 38, y = v => 6 + (H - 12) * (1 - (v - lo) / (hi - lo)), X = i => x0 + (W - x0 - 4) * i / ((x || n) - 1);
          if (api.band) { g.fillStyle = C.line; const a = y(Math.min(hi, api.band[1])), b = y(Math.max(lo, api.band[0])); g.fillRect(x0, a, W - x0, b - a); }
          g.strokeStyle = C.line; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, 6); g.lineTo(x0, H - 6); g.lineTo(W, H - 6); g.stroke();
          g.fillStyle = C.muted; g.font = '12px Lato,sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(f(hi), x0 - 5, 10); g.fillText(f(lo), x0 - 5, H - 10);
          series.forEach(s => { g.strokeStyle = s.color; g.lineWidth = 2; g.beginPath(); s.data.forEach((v, i) => { const yy = Math.max(2, Math.min(H - 2, y(v))); i ? g.lineTo(X(i), yy) : g.moveTo(X(i), yy); }); g.stroke(); });
        },
      };
      const off = onLang(() => api.draw()); ctx && ctx.onDispose(off); requestAnimationFrame(() => api.draw());
      return api;
    },
  };
  return ui;
}
// Копчета, които може да се държат натиснати (мишка, пръст, клавиш).
export function holdButton(ui, label, keys, ctx, onPress) {
  const b = ui.button(label, () => {}, ''); const st = { down: false, el: b }; const src = new Set();
  const on = k => { if (b.disabled) return; if (!src.size && onPress) onPress(); src.add(k); st.down = true; b.classList.add('on'); }, off = k => { src.delete(k); if (!src.size) { st.down = false; b.classList.remove('on'); } };
  b.style.touchAction = 'none'; b.style.userSelect = 'none'; b.oncontextmenu = e => e.preventDefault();
  b.onpointerdown = e => { e.preventDefault(); b.focus(); b.setPointerCapture(e.pointerId); on('p'); };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => off('p');
  const kd = e => { if (e.target.matches && e.target.matches('input,select')) return; if (keys.includes(e.code) || ((e.code === 'Space' || e.code === 'Enter') && document.activeElement === b)) { e.preventDefault(); on(e.code); } }, ku = e => off(e.code), bl = () => { src.clear(); st.down = false; b.classList.remove('on'); };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', bl);
  ctx.onDispose(() => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', bl); });
  return st;
}
