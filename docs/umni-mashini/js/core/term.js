// Текстов екран: редове, рисунки от знаци и бутони за избор.
import { h } from './ui.js';
import { L, set } from './i18n.js';
export function terminal(ctx) {
  const t = h('div', 'term'), k = h('div', 'keys'); t.tabIndex = 0; t.setAttribute('role', 'log'); ctx.stage.append(t, k);
  const api = {
    el: t, keys: k,
    print(txt, cls = '') { const p = h('p', cls, txt); t.append(p); t.scrollTop = t.scrollHeight; return { set: v => set(p, v) }; },
    art(s) { return api.print(s, 'art'); },
    clear() { t.textContent = ''; },
    // opts: [{l, d, on, kind, off}]
    choose(opts) {
      k.textContent = '';
      opts.forEach(o => { const b = h('button', 'btn ' + (o.kind || '')); b.type = 'button'; b.disabled = !!o.off; b.append(h('b', '', o.l)); if (o.d) b.append(h('span', '', o.d)); b.onclick = () => o.on(b); k.append(b); });
    },
  };
  return api;
}
export const barStr = (f, n = 20) => { const q = Math.round(Math.max(0, Math.min(1, f)) * n); return '█'.repeat(q) + '░'.repeat(n - q); };
export { L };
