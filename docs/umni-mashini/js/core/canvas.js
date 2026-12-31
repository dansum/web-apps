// Двумерно платно с логически размери W×H. Мащабира се до ширината на екрана.
import { tr } from './i18n.js';
import { C } from './colors.js';
export function canvas2d(ctx, W, H, label) {
  const cv = document.createElement('canvas'); cv.style.aspectRatio = W + '/' + H; if (label) { cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', tr(label)); }
  ctx.stage.append(cv);
  const g = cv.getContext('2d'), k = { cv, g, W, H, s: 1 };
  const fit = () => { const w = cv.clientWidth || 640, d = Math.min(2, devicePixelRatio || 1); k.s = w / W; const pw = Math.round(w * d); if (cv.width !== pw) { cv.width = pw; cv.height = Math.round(pw * H / W); } const q = cv.width / W; g.setTransform(q, 0, 0, q, 0, 0); };
  k.begin = bg => { fit(); g.clearRect(0, 0, W, H); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } };
  // Текстът никога не е по-малък от 11 px на екрана.
  k.text = (t, x, y, { size = 14, color = C.text, align = 'left', bold = false, base = 'middle', bg, max } = {}) => {
    const px = Math.max(size, 11 / k.s); g.font = (bold ? '700 ' : '') + px + 'px Lato,sans-serif'; g.textAlign = align; g.textBaseline = base; const s = tr(t);
    if (bg) { const w = Math.min(max || 1e9, g.measureText(s).width) + 10, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w + 5 : x - 5; g.fillStyle = bg; k.rr(x0, y - px * .75, w, px * 1.5, 5); g.fill(); }
    g.fillStyle = color; g.fillText(s, x, y, max); return px;
  };
  k.rr = (x, y, w, h, r = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  k.box = (x, y, w, h, fill, r = 6, stroke, lw = 1.5) => { k.rr(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  k.dot = (x, y, r, fill, stroke, lw = 1.5) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  k.line = (pts, color, lw = 2, dash) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = 'round'; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
  k.pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  k.click = f => { cv.style.cursor = 'pointer'; cv.addEventListener('click', e => f(...k.pos(e))); };
  fit(); return k;
}
