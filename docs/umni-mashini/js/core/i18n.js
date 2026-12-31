// Двуезичен текст. L('бг','en') се пази в елемента и се сменя на място, без да се рестартира играта.
let cur = 'bg';
const subs = new Set();
export const lang = () => cur;
export class LText { constructor(bg, en) { this.bg = bg; this.en = en; } }
// Десетичната точка става запетая в българския текст.
const comma = s => String(s).replace(/(\d)\.(\d)/g, '$1,$2');
export const L = (bg, en) => new LText(comma(bg), String(en === undefined ? bg : en));
export const tr = v => (v instanceof LText ? v[cur] : typeof v === 'number' ? (cur === 'bg' ? comma(v) : String(v)) : String(v ?? ''));
export function set(el, v, html = false) {
  el.__l = v; el.__h = html;
  el.setAttribute('data-l', '');
  if (html) el.innerHTML = tr(v); else el.textContent = tr(v);
  return el;
}
export function setLang(l) {
  cur = l === 'en' ? 'en' : 'bg';
  document.documentElement.lang = cur;
  document.querySelectorAll('[data-l]').forEach(el => set(el, el.__l, el.__h));
  subs.forEach(f => f(cur));
}
export const onLang = f => { subs.add(f); return () => subs.delete(f); };
// Четири текста: лесно и пълно ниво, на български и английски.
export const E = (eb, ee, pb, pe) => ({ easy: L(eb, ee), pro: L(pb, pe) });
