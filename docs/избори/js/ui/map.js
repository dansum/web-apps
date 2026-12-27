/* Карта: G.UI.mapSVG(opt) за всички екрани + екран „Карта“ и общите помощници за цели и предварителен ефект (G.UI.field). */
(function () {
'use strict';
if (!G.UI) return;
var U = G.UI, R = G.RULES, M = G.MAP;

/* ================= SVG карта ================= */
var LINES = { 4: ['Велико', 'Търново'], 16: ['Пловдив'], 26: ['София –', 'област'], 27: ['Стара', 'Загора'], 17: ['Пловдив –', 'област'], 32: ['Чужбина'] };
/* отместване на надписите спрямо центъра, за да не се застъпват */
var OFF = { 1: [-6, -8], 2: [22, 0], 4: [-6, -8], 7: [0, 2], 8: [6, 0], 9: [0, 4], 11: [2, -6], 13: [-6, 4], 14: [-4, -4], 17: [-10, -28], 22: [-6, 6], 26: [18, 34], 27: [0, 0], 28: [6, 8], 29: [4, 6], 30: [0, 0], 31: [4, 4] };
/* Врязка за София: градът се дели от три лъча в три района, после се увеличава */
var SOF = { c: [168, 338], k: 1.72, at: [336, 22], rays: { 23: [[30, 370], [290, 372]], 24: [[290, 372], [176, 200]], 25: [[176, 200], [30, 370]] }, lab: { 23: [186, 371], 24: [194, 317], 25: [141, 316] }, names: { 23: 'юг', 24: 'изток', 25: 'запад' } };
function pts(d) { return d.replace(/Z[\s\S]*$/, '').slice(1).split('L').map(function (p) { return p.trim().split(/[ ,]+/).map(Number); }); }
function half(poly, a, b, s) { /* частта от многоъгълника от едната страна на правата a-b */
  var o = [], side = function (p) { return s * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); };
  poly.forEach(function (p, i) { var q = poly[(i + 1) % poly.length], x = side(p), y = side(q); if (x >= 0) o.push(p); if (x * y < 0) { var t = x / (x - y); o.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } }); return o; }
var sofia = null;
function sofiaParts() { if (sofia) return sofia; sofia = {}; var p = pts(M.r[23].d);
  [23, 24, 25].forEach(function (id) { var r = SOF.rays[id], q = half(half(p, SOF.c, r[0], -1), SOF.c, r[1], 1); sofia[id] = 'M' + q.map(function (v) { return v[0].toFixed(1) + ' ' + v[1].toFixed(1); }).join('L') + 'Z'; }); return sofia; }
U.regionName = function (rid) { return rid === 32 ? 'Чужбина' : G.region(rid).name; };

/* opt: { fill:fn(rid)->цвят, label:fn(rid)->кратък текст, title:fn(rid)->текст за подсказка, sel:rid, interactive:bool, cls, abroad:bool(true), name:текст за екранен четец }
   Щракване: U.on(root,'click','[data-rid]', el => +el.dataset.rid). Стрелките и Enter работят сами. */
U.mapSVG = function (opt) {
  opt = opt || {}; var SP = sofiaParts(), ids = Object.keys(M.r).filter(function (k) { return k !== 'pdv' && +k !== 23; }).map(Number).sort(function (a, b) { return a - b; });
  var first = opt.sel || 26;
  function fill(id) { return (opt.fill && opt.fill(id)) || 'var(--land)'; }
  function tip(id) { return opt.title ? opt.title(id) : U.regionName(id) + (G.region(id).seats ? ', ' + G.pl(G.region(id).seats, 'място', 'места') : ''); }
  function g(id, inner, dup) { var t = tip(id), plain = String(t).replace(/<br\s*\/?>/g, ', ').replace(/<[^>]+>/g, '');
    return '<g class="rg' + (opt.sel === id ? ' on' : '') + '" data-rid="' + id + '" data-tip="' + G.esc(t) + '"' + (dup ? ' aria-hidden="true"' : opt.interactive ? ' role="button" tabindex="' + (id === first ? 0 : -1) + '" aria-pressed="' + (opt.sel === id) + '" aria-label="' + G.esc(plain) + '"' : ' role="img" aria-label="' + G.esc(plain) + '"') + '>' + inner + '</g>'; }
  function p(id, d, more) { return '<path class="rs" d="' + d + '" style="fill:' + fill(id) + '" ' + (more || '') + '/>'; }
  function lab(id, x, y, names, cls) { var v = opt.label ? opt.label(id) : null, s = G.region(id).seats, n = names.length;
    return '<text class="ml ' + (cls || '') + '" x="' + x + '" y="' + y + '">' + names.map(function (t, i) { return '<tspan class="mn" x="' + x + '" dy="' + (i ? '1em' : (-.5 * (n - 1)) + 'em') + '">' + t + '</tspan>'; }).join('') +
      '<tspan class="mv" x="' + x + '" dy="' + (n ? '1.05em' : '.35em') + '">' + (v !== null && v !== undefined && v !== '' ? '<tspan class="mval">' + G.esc(v) + '</tspan>' + (s ? '<tspan class="ms"> · ' + s + '</tspan>' : '') : s ? '<tspan class="ms1">' + s + '</tspan>' : '') + '</tspan></text>'; }
  var out = '', labels = '', all = '';
  ids.forEach(function (id) { var r = M.r[id], o = OFF[id] || [0, 0]; all += r.d; out += g(id, p(id, r.d)); labels += lab(id, r.x + o[0], r.y + o[1], LINES[id] || [G.region(id).name]); });
  all += M.r[23].d;
  var pd = M.r.pdv; out += g(16, p(16, pd[2]) + '<circle class="hit" cx="' + pd[0] + '" cy="' + pd[1] + '" r="26"/>');
  labels += lab(16, pd[0] + 12, pd[1] + 34, LINES[16], 'tiny');
  [23, 24, 25].forEach(function (id) { out += g(id, p(id, SP[id]), true); });
  var on = opt.sel, od = on && (on === 16 ? pd[2] : on >= 23 && on <= 25 ? SP[on] : on !== 32 && M.r[on].d);
  /* врязка София */
  var k = SOF.k, tx = SOF.at[0] - SOF.c[0] * k, ty = SOF.at[1] - SOF.c[1] * k, at = function (q) { return [q[0] * k + tx, q[1] * k + ty]; }, ins = '', il = '';
  [23, 24, 25].forEach(function (id) { ins += g(id, p(id, SP[id])); var q = at(SOF.lab[id]); il += lab(id, q[0].toFixed(0), q[1].toFixed(0), [SOF.names[id]], 'in'); });
  var inset = '<g class="inset"><path class="lead" d="M182 292L262 96"/><rect x="234" y="-72" width="204" height="190" rx="14"/><text class="it" x="250" y="102">София</text><g transform="translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ') scale(' + k + ')">' + ins + (on >= 23 && on <= 25 ? '<path class="selp" d="' + SP[on] + '"/>' : '') + '</g>' + il + '</g>';
  var ab = opt.abroad === false ? '' : '<g class="abroad">' + g(32, '<rect class="rs" x="772" y="566" width="212" height="74" rx="14" style="fill:' + fill(32) + '"/><g class="plane" transform="translate(786 588) scale(1.25)">' + (G.ICONS.plane || '') + '</g>') + lab(32, 896, 600, ['Чужбина']) + (on === 32 ? '<rect class="selp" x="772" y="566" width="212" height="74" rx="14"/>' : '') + '</g>';
  return '<div class="bgmap ' + (opt.cls || '') + (opt.interactive ? ' act' : '') + '"><svg viewBox="-14 -78 1048 744" role="group" aria-label="' + G.esc(opt.name || 'Карта на избирателните райони') + '">' +
    '<defs><linearGradient id="mShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".07"/></linearGradient></defs>' +
    '<g aria-hidden="true"><path class="sea" d="' + SEA + '"/>' + WAVES + '<path class="shadow" d="' + all + '" transform="translate(0 7)"/></g>' + out +
    '<g class="deco" aria-hidden="true"><path d="' + all + '" fill="url(#mShade)"/>' + RELIEF + '<text class="sealab" x="972" y="330">Черно</text><text class="sealab" x="972" y="352">море</text></g>' +
    (od ? '<path class="selp" d="' + od + '"/>' : '') + inset + '<g class="labels" aria-hidden="true">' + labels + '</g>' + ab + '</svg></div>';
};
var SEA = 'M1050 -90L1050 680L1015 680Q970 610 935 560Q905 520 894 506L820 470L810 260L940 170L978 100Q1000 30 1012 -90Z';
var WAVES = '<path class="wave" d="M925 250q8 -6 16 0t16 0M960 420q8 -6 16 0t16 0M935 470q8 -6 16 0t16 0M985 200q8 -6 16 0t16 0M990 520q8 -6 16 0t16 0"/>';
/* едва видими върхове: Стара планина, Рила, Пирин, Родопи, Странджа */
var RELIEF = '<path class="peaks" d="' + [[100, 190], [128, 222], [160, 250], [196, 262], [300, 300], [338, 306], [380, 316], [420, 308], [470, 316], [520, 300], [566, 290], [612, 288], [660, 276], [712, 270], [770, 276], [218, 426], [240, 446], [196, 520], [212, 556], [280, 530], [310, 560], [350, 500], [396, 560], [420, 590], [470, 560], [800, 432], [832, 446], [150, 372], [262, 350]].map(function (q) { return 'M' + (q[0] - 11) + ' ' + (q[1] + 7) + 'l9 -13l5 6l3 -3l7 10'; }).join('') + '"/>';

/* клавиатура за всички карти */
if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) {
  var c = e.target.closest && e.target.closest('.bgmap.act .rg'); if (!c) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (e.repeat) return; c.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
  var v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!v) return; e.preventDefault();
  var box = c.closest('.bgmap'), a = c.getBoundingClientRect(), best = null, bd = 1e9;
  box.querySelectorAll('.rg[tabindex]').forEach(function (n) { if (n === c) return; var b = n.getBoundingClientRect(), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, f = dx * v[0] + dy * v[1], s = Math.abs(dx * v[1]) + Math.abs(dy * v[0]); if (f < 3) return; var d = f + s * 2.2; if (d < bd) { bd = d; best = n; } });
  if (best) { c.setAttribute('tabindex', -1); best.setAttribute('tabindex', 0); best.focus(); }
});

/* ================= Общи помощници за действия с цел (ползва ги и щабът) ================= */
var F = U.field = {}, KEEP = {};
F.targets = function (a) { return a.target === 'region' ? G.REGIONS.map(function (r) { return r.id; }) : a.target === 'group' ? G.GROUPS.map(function (g) { return g.id; }) : a.target === 'issue' ? G.ISSUE_IDS : a.target === 'rival' ? G.RIVALS.map(function (r) { return r.id; }) : a.target === 'area' ? G.Learn.AREAS.map(function (x) { return x.id; }) : []; };
F.name = function (S, kind, t) { return kind === 'region' ? U.regionName(+t) : kind === 'group' ? G.byId(G.GROUPS, t).name : kind === 'issue' ? G.byId(G.ISSUES, t).name : kind === 'rival' ? S.parties[t].name : kind === 'area' ? G.Learn.area(t).name : ''; };
F.shown = function (S) { return G.Actions.list.filter(function (a) { return !a.show || a.show(S); }); };
function pidsOf(S) { return S.order.filter(function (p) { return p !== 'oth'; }); }
/* Дялове от последното проучване; без проучване: публичните начални дялове на съперниците и 3% за нас */
F.nat = function (S) { var q = S.polls && S.polls[0]; if (q) return q.s; var o = {}, t = 3 + G.OTHERS; G.RIVALS.forEach(function (r) { t += r.start; }); G.RIVALS.forEach(function (r) { o[r.id] = 100 * r.start / t; }); o.me = 3; o.oth = 100 * G.OTHERS / t; return o; };
var wCache = {};
function votersW(r) { if (wCache[r.id]) return wCache[r.id]; var s = 0; G.GROUPS.forEach(function (g) { s += r.mix[g.id] * r.tk * g.turn; }); return (wCache[r.id] = r.voters * s); }
function allW() { return G.sum(G.REGIONS.map(votersW)); }
/* Оценка по крепости: дялът в страната, преразпределен по силни райони и състав. Не ползва истинския модел на вота. */
function strong(S, pid, r) { var p = S.parties[pid], s = 0, t = 0; G.GROUPS.forEach(function (g) { var w = r.mix[g.id] * r.tk * g.turn; t += w; s += w * Math.exp(((pid === 'me' ? 0 : p.aff[g.id] || 0) + (p.reg[r.id] || 0) + (pid === 'me' ? G.Model.orgPts(p, r.id) : 0)) / R.T); }); return s / t; }
/* Старо районно проучване: делът на всяка партия се мести с промяната ѝ в страната оттогава. adj: преизчислено */
function fresh(S, q, rid, nat) {
  var w = q.regW && q.regW[rid] || q.w, o = { s: q.reg[rid], src: 'poll', w: w, name: q.name }, top = S.polls[0], old = null, gap = 1e9, s = {}, t = 0, p; if (top.w <= w) return o;
  S.polls.forEach(function (x) { if (x === top || !x.s || (x.c && top.c && x.c !== top.c)) return; var g = Math.abs(x.w - w); if (g < gap) { gap = g; old = x; } }); if (!old) return o;
  for (p in o.s) { s[p] = o.s[p] * G.clamp((nat[p] || .1) / Math.max(.1, old.s[p] || .1), .2, 5); t += s[p]; } for (p in s) s[p] = 100 * s[p] / t; o.s = s; o.adj = true; return o;
}
/* → {rid:{s:{pid:%}, src:'poll'|'est', w, name}} за всички райони */
F.regions = function (S) {
  var nat = F.nat(S), out = {}, avg = {}, W = allW();
  S.order.forEach(function (p) { avg[p] = 0; G.REGIONS.forEach(function (r) { avg[p] += strong(S, p, r) * votersW(r) / W; }); });
  G.REGIONS.forEach(function (r) { var q = null; (S.polls || []).some(function (x) { if (x.reg && x.reg[r.id]) { q = x; return true; } });
    if (q && (q.rn && q.rn[r.id] || 400) >= 300) { out[r.id] = fresh(S, q, r.id, nat); return; }
    var s = {}, t = 0; S.order.forEach(function (p) { s[p] = (nat[p] || 0) * strong(S, p, r) / avg[p]; t += s[p]; }); S.order.forEach(function (p) { s[p] = 100 * s[p] / t; });
    /* малка извадка (80 души на район): тежи колкото една четвърт от оценката на щаба */
    if (q) { var f = fresh(S, q, r.id, nat), k = q.rn[r.id] / (q.rn[r.id] + 240); for (var x in s) if (f.s[x] !== undefined) s[x] = k * f.s[x] + (1 - k) * s[x]; }
    out[r.id] = { s: s, src: 'est' }; });
  return out;
};
/* грешка за конкретен дял: обявената е за дял около 50% */
F.moe = function (q, pid) { var v = G.clamp(q.s[pid] / 100, .003, .997); return (q.moe || 0) * 2 * Math.sqrt(v * (1 - v)); };
F.rank = function (s) { return Object.keys(s).filter(function (p) { return p !== 'oth'; }).sort(function (a, b) { return s[b] - s[a]; }); };
/* Места при този резултат: методът на най-големите остатъци сред партиите над 4% */
F.seats = function (S, sh) { var v = {}; pidsOf(S).forEach(function (p) { if ((sh[p] || 0) >= R.THRESHOLD) v[p] = sh[p]; }); return G.Model.hare(v, R.SEATS); };
/* Колко процентни пункта в района делят партията от още един мандат (win) и от загуба на последния (lose) */
F.next = function (S, rid, RG) {
  var r = G.region(rid), s = RG[rid].s, nat = F.nat(S), v = {}, k; if (!r.seats) return null;
  pidsOf(S).forEach(function (p) { if (p === 'me' || (nat[p] || 0) >= R.THRESHOLD) v[p] = s[p] || 0; });
  var base = G.Model.hare(v, r.seats).me, win = null, lose = null, m = v.me;
  function at(d) { v.me = Math.max(0, m + d); return G.Model.hare(v, r.seats).me; }
  for (k = 1; k <= 300 && win === null; k++) if (at(k / 10) > base) win = k / 10;
  for (k = 1; base && k <= 300 && lose === null; k++) if (at(-k / 10) < base) lose = k / 10;
  return { have: base, win: win === null ? 30 : win, lose: lose, votes: (win === null ? 30 : win) / 100 * votersW(r) };
};
/* Очакван принос в процентни пунктове: {loc: в района, nat: в страната} по последното проучване и правилото p(1−p)·10 */
F.gain = function (S, a, t, RG) {
  var nat = F.nat(S), slope = function (x) { x = G.clamp(x / 100, .008, 1); return x * (1 - x) * R.T; }, me = S.parties.me, W = allW(), fx = null;
  try { fx = a.preview ? a.preview(S, t) : null; } catch (e) { return null; }
  /* каквото вдига цялата партия: инерция, доверие, единство, ентусиазъм и отзвукът в новините */
  function wide(x) { var u = (fx.momentum || 0) + .09 * (fx.trust || 0) + .03 * (fx.unity || 0) + (fx.echo || 0) * G.Engine.diff(S).gain; return u * slope(x) + x * .36 * (fx.ent || 0) / 100 / (.82 + .36 * me.ent / 100); }
  if (a.target === 'region' && fx && fx.regions && fx.regions.length > 1) { var one = fx.regions; fx = Object.assign({}, fx, { regions: null }); RG = RG || F.regions(S); return { loc: null, nat: G.sum(one.map(function (x) { var z = F.gain(S, { id: a.id, target: 'region', preview: function () { return { groups: fx.groups }; } }, x, RG); return z ? z.nat : 0; })) + wide(nat.me) }; }
  if (a.target === 'region') { if (!t) return null; var r = G.region(t), p = (RG || (RG = F.regions(S)))[t].s.me, loc = 0, tw = 0, d = G.Engine.diff(S).gain;
    if (a.id === 'org') loc = R.ORG * slope(p);
    else if (a.id === 'gotv') loc = p * (1 - p / 100) * (+(String(fx).match(/\d+/) || [0])[0]) / 100;
    else if (fx && fx.groups) { G.GROUPS.forEach(function (g) { var w = r.mix[g.id] * r.tk * g.turn, x = fx.groups[g.id] || 0, cur = Math.max(0, S.att[t][g.id].me || 0); tw += w; loc += w * x * (x > 0 ? d * G.mod(S, 'me', 'group.' + g.id) * G.clamp(1.15 - cur / 22, .12, 1) : 1); }); loc = loc / tw * slope(p); } else return null;
    var ex = fx && typeof fx === 'object'; return { loc: loc + (ex ? wide(p) : 0), nat: loc * votersW(r) / W + (ex ? wide(nat.me) : 0) }; }
  if (!fx || typeof fx !== 'object' || !fx.groups) return null;
  var q = S.polls && S.polls[0], n = 0; for (var k in fx.groups) { var g = G.byId(G.GROUPS, k), w = 0; if (!g) continue; G.REGIONS.forEach(function (r) { if (!fx.regions || fx.regions.indexOf(r.id) >= 0) w += r.voters * r.mix[k] * r.tk * g.turn; }); n += fx.groups[k] * (fx.groups[k] > 0 ? G.Engine.diff(S).gain * G.mod(S, 'me', 'group.' + k) : 1) * slope(q && q.grp && q.grp[k] ? q.grp[k].me : nat.me) * w / W; }
  return { loc: null, nat: n + wide(nat.me) };
};
F.costHTML = function (S, a, t) { var c = G.Actions.cost(S, a, t), o = '';
  [['ap', 'clock', 'време', S.ap], ['money', 'wallet', 'пари', S.money], ['energy', 'battery-medium', 'енергия', S.energy], ['infl', 'key-round', 'влияние', S.infl]].forEach(function (k) { if (c[k[0]]) o += '<span class="cst' + (c[k[0]] > k[3] ? ' short' : '') + '">' + U.icon(k[1]) + '<span class="vh">' + k[2] + ' </span>' + (k[0] === 'money' ? G.eur(c.money) : Math.round(c[k[0]] * 10) / 10) + '</span>'; });
  return '<span class="csts">' + (o || '<span class="cst">безплатно</span>') + '</span>'; };
/* Причина: общата проверка на ядрото, пазена от грешка при липсваща цел */
F.can = function (S, a, t) { if (a.target && a.target !== 'none' && (t === undefined || t === null)) return 'Избери цел.'; try { return G.Actions.can(S, a, t); } catch (e) { return 'Не е възможно сега.'; } };
F.previewHTML = function (S, a, t, RG) {
  var fx; try { fx = a.preview ? a.preview(S, t) : null; } catch (e) { fx = null; } if (!fx) return ''; var ar = G.Learn.areaOfAct(a), foot = a.id === 'study' ? '' : F.lastHTML(S, a); if (typeof fx === 'string') return '<p class="mpv">' + (a.id === 'study' || /^debate/.test(a.id) ? fx : G.Learn.text(S, fx, ar)) + '</p>' + F.gainHTML(S, a, t, RG) + foot;
  var ks = Object.keys(fx.groups || {}), same = ks.length > 4 && ks.every(function (k) { return Math.abs(fx.groups[k] - fx.groups[ks[0]]) < .05; }), list;
  if (same) { var c = G.clone(fx); delete c.groups; list = [{ icon: 'users-round', label: 'Всички групи' + (a.target === 'region' ? ' в района' : ''), val: G.sign(fx.groups[ks[0]], 1), tone: fx.groups[ks[0]] > 0 ? 'up' : 'down' }].concat(G.fx.list(S, c)); } else list = G.fx.list(S, fx);
  var full = G.Learn.level(S, ar) > 2 && !U.hideAll(S); return U.hint(S, list, ar) + (fx.range && full ? '<p class="small muted">Според деня: от ' + G.sign(fx.range[0], 1) + ' до ' + G.sign(fx.range[1], 1) + ' точки симпатия в района.</p>' : '') + (fx.note ? '<p class="small muted">' + G.Learn.text(S, fx.note, ar) + '</p>' : '') + F.gainHTML(S, a, t, RG) + foot;
};
/* Какво стана миналия път: най-честният учител */
F.lastHTML = function (S, a) { var x = G.Learn.last(S, a.id); if (!x || !x.nat) return ''; var nm = x.t === null ? '' : F.name(S, a.target, x.t); return '<p class="mpv small muted">Последния път (' + (x.c === S.cycle ? 'седмица ' + x.w : 'миналата кампания') + (nm ? ', ' + nm : '') + '): <b>' + G.sign(x.nat, 2) + '</b> п.п. в страната</p>'; };
/* Под степен 3 пунктовете не се показват предварително */
F.sees = function (S, a) { return U.hideAll(S) ? 0 : G.Learn.level(S, G.Learn.areaOfAct(a)); };
/* Истинският ефект върху копие на играта, без съобщения и постижения. Показва се само като обхват */
F.trial = function (S, a, t) { try { var C = G.clone(S), n = G.Model.national(C), r = a.run(C, t) || {}; G.fx.apply(C, r.fx, { src: a.id }); return G.Model.national(C) - n; } catch (e) { return 0; } };
F.gainHTML = function (S, a, t, RG) { if (F.sees(S, a) < 3) return ''; var g = F.gain(S, a, t, RG); if (!g || !g.nat) return ''; var tr = F.trial(S, a, t); if (tr > .005) g = { loc: g.loc, nat: tr }; return '<p class="mpv small muted" tabindex="0" data-tip="Оценка по последното проучване и по това колко вече си работил там. Истинският ефект зависи и от късмета.">Очаквано: ' + (g.loc !== null ? '<b>' + G.Learn.range(g.loc, 1, 'l' + a.id + t) + '</b> п.п. в района, ' : '') + '<b>' + G.Learn.range(g.nat, 2, 'n' + a.id + t) + '</b> п.п. в страната</p>' + F.seatHTML(S, a, t, RG, g); };
/* Колко гласа носи ходът тук и колко делят партията от следващото място в района */
F.seatHTML = function (S, a, t, RG, g) {
  if (a.target !== 'region' || !t || !G.region(t).seats) return ''; RG = RG || F.regions(S); var nx = F.next(S, t, RG), v = Math.round(g.loc / 100 * votersW(G.region(t)) / 10) * 10; if (!nx) return '';
  return '<p class="mpv small muted">До следващото място в района: още около <b>' + G.num(Math.round(nx.votes / 100) * 100) + '</b> гласа.' + (v > 0 ? ' Този ход носи <b>' + G.Learn.range(v, 0, 'v' + t).replace(/\+/g, '') + '</b>.' : '') + (F.nat(S).me < R.THRESHOLD ? ' Важи само ако минеш 4% в страната.' : '') + '</p>';
};

/* Рисува в root, като пази фокуса и превъртането. Възлите с data-keep помнят позицията си и след U.refresh. */
F.paint = function (root, html) {
  var a = document.activeElement, sel = null;
  if (a && root.contains(a)) sel = a.id ? '#' + a.id : a.dataset.k ? '[data-k="' + a.dataset.k + '"]' : a.dataset.rid ? '.bgmap .rg[tabindex="0"]' : null;
  if (!root._kp) { root._kp = 1; root.addEventListener('scroll', function (e) { var k = e.target.dataset && e.target.dataset.keep; if (k) KEEP[k] = [e.target.scrollLeft, e.target.scrollTop]; }, true); }
  root.innerHTML = html;
  root.querySelectorAll('[data-keep]').forEach(function (n) { var k = KEEP[n.dataset.keep]; if (k) { n.scrollLeft = k[0]; n.scrollTop = k[1]; } });
  if (sel) { var f = root.querySelector(sel); if (f) f.focus({ preventScroll: true }); }
};
F.mix = function (color, pct) { return 'color-mix(in srgb, ' + color + ' ' + Math.round(G.clamp(pct, 0, 100)) + '%, var(--land))'; };

/* ================= Екран „Карта“ ================= */
var LAYERS = [['lead', 'Водещ'], ['mine', 'Моят дял'], ['next', 'До още място'], ['org', 'Структури'], ['mob', 'Мобилизация'], ['demo', 'Състав'], ['riv', 'Съперник']];
var HELP = {
  lead: 'Коя партия води и с колко. По-наситен цвят значи по-голяма преднина.', mine: 'Дялът на партията по райони.',
  next: 'Колко процентни пункта ти трябват за още едно място в района. Броят на всички места идва от дела ти в страната; районът решава къде се пада следващото.',
  org: 'Ниво на твоите структури, от 0 до 5. Всяко ниво носи постоянен плюс и по-силни митинги.', mob: 'Извеждане на вота: с колко процента повече от твоите хора ще стигнат до урните.',
  demo: 'Каква част от избирателите в района са от избраната група.', riv: 'Дялът на избрания съперник. Там, където е силен, ударът му боли най-много.' };
function st(S) { return G.m(S, 'mapui', { layer: 'lead', grp: 'families', riv: 'red', sel: 23, zoom: 0, sort: 'seats', dir: -1 }); }
function layer(S, u, RG) {
  var me = S.parties.me, L = { fill: null, label: null, legend: '' }, vals = {}, max = 0, color, fmt;
  function scale(fn, col, f, lo, hi) { var mn = 1e9; G.REGIONS.forEach(function (r) { var v = fn(r); vals[r.id] = v; if (v !== null) { max = Math.max(max, v); mn = Math.min(mn, v); } }); if (lo !== undefined) mn = lo; if (hi) max = hi; color = col; fmt = f; var span = max - mn || 1;
    L.fill = function (id) { return vals[id] === null ? 'var(--land)' : F.mix(col, 6 + 74 * (vals[id] - mn) / span); }; L.label = function (id) { return vals[id] === null ? '' : f(vals[id]); };
    L.legend = '<span class="ramp"><span>' + f(mn) + '</span><i style="background:linear-gradient(90deg,' + F.mix(col, 6) + ',' + F.mix(col, 80) + ')"></i><span>' + f(max) + '</span></span>'; }
  var pc = function (v) { return Math.round(v) + '%'; };
  if (u.layer === 'mine') scale(function (r) { return RG[r.id].s.me || 0; }, me.color, function (v) { return v < 10 ? G.pct(v) : pc(v); }, 0);
  else if (u.layer === 'riv') scale(function (r) { return RG[r.id].s[u.riv] || 0; }, S.parties[u.riv].color, pc, 0);
  else if (u.layer === 'org') scale(function (r) { return me.org[r.id] || 0; }, 'var(--up)', String, 0, 5);
  else if (u.layer === 'mob') scale(function (r) { return (S.gotv[r.id] || {}).me || 0; }, 'var(--warn)', function (v) { return '+' + Math.round(v) + '%'; }, 0, 30);
  else if (u.layer === 'demo') scale(function (r) { return 100 * r.mix[u.grp]; }, 'var(--link)', pc);
  else if (u.layer === 'next') { var nx = {}; G.REGIONS.forEach(function (r) { nx[r.id] = F.next(S, r.id, RG); }); L.fill = function (id) { return nx[id] ? F.mix('var(--accent)', 82 - 10 * nx[id].win) : 'var(--land)'; }; L.label = function (id) { return nx[id] ? '+' + nx[id].win.toFixed(1).replace('.', ',') : ''; };
    L.legend = '<span class="ramp"><span>+0,1 п.п.</span><i style="background:linear-gradient(90deg,' + F.mix('var(--accent)', 82) + ',' + F.mix('var(--accent)', 2) + ')"></i><span>+8 п.п. и повече</span></span>'; }
  else { var used = {}; L.fill = function (id) { var k = F.rank(RG[id].s), d = RG[id].s[k[0]] - RG[id].s[k[1]]; return F.mix(S.parties[k[0]].color, 45 + d * 3.5); }; L.label = function (id) { return (RG[id].src === 'est' ? '~' : '') + S.parties[F.rank(RG[id].s)[0]].short; };
    G.REGIONS.forEach(function (r) { var p = F.rank(RG[r.id].s)[0]; used[p] = (used[p] || 0) + 1; });
    L.legend = '<ul class="swl">' + Object.keys(used).sort(function (a, b) { return used[b] - used[a]; }).map(function (p) { return '<li><i style="background:' + S.parties[p].color + '"></i>' + G.esc(S.parties[p].name) + ' <b>' + used[p] + '</b></li>'; }).join('') + '</ul>'; }
  return L;
}
F.bars = function (S, s, n) { var k = F.rank(s).slice(0, n || 3); if (k.indexOf('me') < 0) k.push('me'); var mx = Math.max(s[k[0]], 1); return '<ul class="mbars">' + k.map(function (p) { return '<li' + (p === 'me' ? ' class="me"' : '') + '><span>' + G.esc(S.parties[p].name) + '</span><span class="bar" aria-hidden="true"><i style="width:' + 100 * s[p] / mx + '%;background:' + S.parties[p].color + '"></i></span><b>' + G.pct(s[p] || 0) + '</b></li>'; }).join('') + '</ul>'; };
F.pips = function (n) { var o = ''; for (var i = 1; i <= 5; i++) o += '<i' + (i <= n ? ' class="on"' : '') + '></i>'; return '<span class="pips" role="img" aria-label="ниво ' + n + ' от 5">' + o + '</span>'; };
function cand(S, rid) { var c = S.m.people && S.m.people.cands && S.m.people.cands[rid]; if (Array.isArray(c)) c = c[0]; if (!c) return S.m.people && S.m.people.cands ? '<span class="down">няма водач</span>' : ''; return typeof c === 'string' ? G.esc(c) : c.name ? G.esc(c.name) + (c.job ? '<br><span class="small muted">' + G.esc(c.job) + (typeof c.pts === 'number' ? ', принос ' + G.sign(c.pts, 1) + ' точки' : '') + '</span>' : '') : ''; }
function panel(S, u, RG) {
  var id = u.sel, r = G.region(id), q = RG[id], me = S.parties.me, org = me.org[id] || 0, mob = (S.gotv[id] || {}).me || 0, nx = F.next(S, id, RG), hot = G.byId(G.ISSUES, r.hot), my = me.issues[r.hot] || 0, cd = cand(S, id), sat = 0;
  G.GROUPS.forEach(function (g) { sat += r.mix[g.id] * Math.max(0, S.att[id][g.id].me || 0); });
  var acts = F.shown(S).filter(function (a) { return a.target === 'region'; });
  return '<header class="ph"><h2>' + U.regionName(id) + '</h2><span class="muted">МИР ' + id + (r.seats ? ' · ' + G.pl(r.seats, 'място', 'места') : ' · без собствени места') + ' · ' + G.num(r.voters) + ' избиратели</span></header>' +
    (id === 32 ? '<p class="small muted">Гласовете от чужбина се броят за прага и за общия брой места.</p>' : '') +
    '<section><h3>Кой е силен <small class="muted">' + (q.src === 'poll' ? 'проучване от седмица ' + q.w + (q.adj ? ', поправено според последното за страната' : S.week - q.w > 5 ? ', остаряло' : '') : 'оценка по крепости, без проучване') + '</small></h3>' + F.bars(S, q.s, 4) + (nx ? '<p class="small">' + (nx.have ? 'При този резултат: <b>' + G.pl(nx.have, 'място', 'места') + '</b> за теб. ' : 'Засега без място. ') + 'До още едно: <b>+' + nx.win.toFixed(1).replace('.', ',') + ' п.п.</b> (около ' + G.num(Math.round(nx.votes / 100) * 100) + ' гласа)' + (nx.lose !== null ? '. Губиш едно при <b>−' + nx.lose.toFixed(1).replace('.', ',') + ' п.п.</b>' : '.') + (F.nat(S).me < R.THRESHOLD ? ' <span class="down">Важи само ако минеш 4% в страната.</span>' : '') + '</p>' : '') + '</section>' +
    '<dl class="facts"><div><dt>Структура</dt><dd>' + F.pips(org) + ' ' + org + '/5</dd></div><div><dt>Мобилизация</dt><dd>+' + Math.round(mob) + '% от най-много 30%</dd></div><div tabindex="0" data-tip="Колко вече си работил тук. При високо ниво новите действия носят по-малко."><dt>Вложена работа</dt><dd>' + U.bar(100 * sat / 22, { label: 'Вложена работа' }) + '</dd></div><div><dt>Гореща тема</dt><dd>' + U.icon(hot.icon) + ' ' + hot.name + '<br><span class="small muted">Твоята позиция: ' + (Math.abs(my) < .25 ? 'неутрална' : G.esc(my > 0 ? hot.hi : hot.lo)) + '</span></dd></div>' + (cd ? '<div><dt>Водач на листа</dt><dd>' + cd + '</dd></div>' : '') + '</dl>' +
    '<section><h3>Действия тук</h3>' + U.clear(S, 'field') + '<ul class="racts">' + acts.map(function (a) { var c = F.can(S, a, id); return '<li><div class="ra-h">' + U.icon(a.icon) + '<b>' + a.name + '</b>' + F.costHTML(S, a, id) + '</div><div class="ra-b"><div>' + F.previewHTML(S, a, id, RG) + (c === true ? '' : '<p class="mwhy small">' + U.icon('lock') + ' ' + c + '</p>') + '</div>' + U.btn('Направи', 'id="mapa-' + a.id + '" data-run="' + a.id + '" aria-label="' + G.esc(a.name) + ': ' + U.regionName(id) + '"', { cls: 'primary', disabled: c !== true }) + '</div></li>'; }).join('') + '</ul></section>' +
    '<section><h3>Състав <small class="muted">дял от избирателите, спрямо страната</small></h3><ul class="mixl">' + G.GROUPS.filter(function (g) { return r.mix[g.id] > .005; }).sort(function (a, b) { return r.mix[b.id] - r.mix[a.id]; }).map(function (g) { var v = 100 * r.mix[g.id], d = v - 100 * natMix(g.id); return '<li>' + U.icon(g.icon) + '<span>' + g.name + '</span><b>' + Math.round(v) + '%</b><small class="' + (Math.abs(d) < 1 ? 'muted' : d > 0 ? 'up' : 'down') + '">' + G.sign(Math.round(d)) + '</small></li>'; }).join('') + '</ul></section>';
}
function natMix(g) { var a = 0, t = 0; G.REGIONS.forEach(function (r) { a += r.voters * r.mix[g]; t += r.voters; }); return a / t; }
function table(S, u, RG) {
  var me = S.parties.me, rows = G.REGIONS.map(function (r) { var k = F.rank(RG[r.id].s), n = F.next(S, r.id, RG); return { id: r.id, name: U.regionName(r.id), seats: r.seats, lead: k[0], leadv: RG[r.id].s[k[0]], mine: RG[r.id].s.me || 0, org: me.org[r.id] || 0, mob: (S.gotv[r.id] || {}).me || 0, next: n ? n.win : 99 }; }), k = u.sort, d = u.dir;
  rows.sort(function (a, b) { return (k === 'name' ? a.name.localeCompare(b.name, 'bg') : k === 'lead' ? a.leadv - b.leadv : a[k] - b[k]) * d || b.seats - a.seats; });
  function th(id, name, cls) { return '<th class="' + (cls || '') + '" aria-sort="' + (k === id ? d > 0 ? 'ascending' : 'descending' : 'none') + '"><button data-sort="' + id + '" data-k="s-' + id + '">' + name + (k === id ? U.icon('chevron-down', d > 0 ? 'mflip' : '') : '') + '</button></th>'; }
  return '<div class="tbl" data-keep="rtab" tabindex="0" aria-label="Таблица на районите"><table class="rtab"><thead><tr>' + th('name', 'Район') + th('seats', 'Места', 'n') + th('lead', 'Водещ', 'opt') + th('mine', 'Моят дял', 'n') + th('next', 'До +1', 'n') + th('org', 'Структура', 'n opt') + th('mob', 'Моб.', 'n opt') + '</tr></thead><tbody>' + rows.map(function (r) { var p = S.parties[r.lead]; return '<tr' + (r.id === u.sel ? ' class="on"' : '') + '><td><button data-pick="' + r.id + '" data-k="p-' + r.id + '">' + r.name + '</button></td><td class="n">' + (r.seats || '–') + '</td><td class="opt"><span class="mdot" style="background:' + p.color + '"></span>' + G.esc(p.short) + ' ' + Math.round(r.leadv) + '%</td><td class="n">' + G.pct(r.mine) + '</td><td class="n">' + (r.seats ? '+' + r.next.toFixed(1).replace('.', ',') : '–') + '</td><td class="n opt">' + r.org + '</td><td class="n opt">' + (r.mob ? '+' + Math.round(r.mob) + '%' : '–') + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
function view(S) {
  var u = st(S), RG = F.regions(S), L = layer(S, u, RG), np = G.REGIONS.filter(function (r) { return RG[r.id].src === 'poll'; }).length, polls = u.layer === 'lead' || u.layer === 'mine' || u.layer === 'next' || u.layer === 'riv';
  var lay = G.byId(LAYERS.map(function (l) { return { id: l[0], n: l[1] }; }), u.layer);
  var sum = function (id) { var q = RG[id], k = F.rank(q.s), r = G.region(id); return '<b>' + U.regionName(id) + '</b>' + (r.seats ? ', ' + G.pl(r.seats, 'място', 'места') : '') + '<br>' + (q.src === 'est' ? 'Оценка: ' : 'Проучване: ') + k.slice(0, 2).map(function (p) { return G.esc(S.parties[p].name) + ' ' + Math.round(q.s[p]) + '%'; }).join(', ') + '<br>Ние: ' + G.pct(q.s.me || 0) + ', структура ' + (S.parties.me.org[id] || 0); };
  return '<h1 class="vh">Карта на районите</h1><div class="mapscr"><div class="mapcol"><div class="card mapcard"><div class="tabs" role="group" aria-label="Слой на картата" data-keep="lay">' + LAYERS.map(function (l) { return '<button data-layer="' + l[0] + '" data-k="l-' + l[0] + '" aria-pressed="' + (u.layer === l[0]) + '">' + l[1] + '</button>'; }).join('') + '</div>' +
    '<div class="maphead"><p class="small muted">' + HELP[u.layer] + '</p>' + (u.layer === 'demo' ? '<select id="mapGrp" aria-label="Група">' + G.GROUPS.map(function (g) { return '<option value="' + g.id + '"' + (g.id === u.grp ? ' selected' : '') + '>' + g.name + '</option>'; }).join('') + '</select>' : u.layer === 'riv' ? '<select id="mapRiv" aria-label="Съперник">' + G.RIVALS.map(function (g) { return '<option value="' + g.id + '"' + (g.id === u.riv ? ' selected' : '') + '>' + G.esc(S.parties[g.id].name) + '</option>'; }).join('') + '</select>' : '') + '</div>' +
    '<div class="mapzoom' + (u.zoom ? ' big' : '') + '" data-keep="zoom"' + (u.zoom ? ' tabindex="0" aria-label="Увеличена карта, може да се плъзга"' : '') + '>' + U.mapSVG({ interactive: true, sel: u.sel, fill: L.fill, label: L.label, title: sum, name: 'Карта: ' + lay.n }) + '</div>' +
    '<div class="legend">' + L.legend + '<button type="button" class="btn ghost zoomb" id="mapZoom" aria-pressed="' + !!u.zoom + '">' + U.icon(u.zoom ? 'minus' : 'plus') + '<span>' + (u.zoom ? 'Цялата карта' : 'Увеличи') + '</span></button></div>' +
    (polls ? '<p class="small muted src">' + (np ? 'Проучване има за ' + (np === 32 ? '31 района и чужбина' : G.pl(np, 'район', 'района')) + '. ' + (np < 32 ? 'Останалите са оценка на щаба по крепости и състав.' : '') : 'Няма проучване по райони. Показана е оценка на щаба по крепости, състав и дял в страната.') + '</p>' : '') + '</div></div>' +
    '<aside class="card rpanel" aria-label="Избран район">' + panel(S, u, RG) + '</aside>' +
    '<div class="card rlist"><h3>Всички райони</h3>' + table(S, u, RG) + '</div></div>';
}
U.screen({ id: 'map', name: 'Карта', icon: 'map', order: 20, phases: ['campaign'], render: function (root, S, arg) {
  var u = st(S); if (arg && +arg >= 1 && +arg <= 32) { u.sel = +arg; U.arg = null; }
  function p() { F.paint(root, view(S)); } p();
  U.on(root, 'click', '.bgmap [data-rid]', function (e) { u.sel = +e.dataset.rid; p(); });
  U.on(root, 'click', '[data-pick]', function (e) { u.sel = +e.dataset.pick; p(); var n = root.querySelector('.rpanel'), b = n.getBoundingClientRect(); if (b.top < 60 || b.top > innerHeight * .7) n.scrollIntoView({ block: 'start' }); });
  U.on(root, 'click', '[data-layer]', function (e) { u.layer = e.dataset.layer; p(); });
  U.on(root, 'click', '[data-sort]', function (e) { var k = e.dataset.sort; if (u.sort === k) u.dir = -u.dir; else { u.sort = k; u.dir = k === 'name' || k === 'next' ? 1 : -1; } p(); });
  U.on(root, 'click', '#mapZoom', function () { u.zoom = u.zoom ? 0 : 1; p(); if (u.zoom && !KEEP.zoom) { var z = root.querySelector('.mapzoom'), s = root.querySelector('.selp'); if (s) { var a = s.getBoundingClientRect(), b = z.getBoundingClientRect(); z.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; } } });
  U.on(root, 'change', '#mapGrp', function (e) { u.grp = e.value; p(); }); U.on(root, 'change', '#mapRiv', function (e) { u.riv = e.value; p(); });
  U.on(root, 'click', '[data-run]', function (e) { var now = Date.now(); if (now - (F.ranAt || 0) < 350) return; F.ranAt = now; var hq = G.m(S, 'hq', {}); hq.tgt = hq.tgt || {}; hq.tgt.region = u.sel; hq.last = { id: e.dataset.run, t: u.sel }; U.act(e.dataset.run, u.sel); });
} });
})();
