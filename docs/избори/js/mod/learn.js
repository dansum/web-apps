/* Учене: колко ясно вижда играчът ефекта, преди да реши. Самите ефекти не се променят, променя се само какво се показва.
   Степен 0: само накъде; 1: кои групи и показатели; 2: колко силно; 3: приблизителни числа. Точното излиза след решението. */
(function () {
var L = G.Learn = {};
L.AREAS = [
  { id: 'field', name: 'Терен', icon: 'map', about: 'митинги, обиколки, срещи, дарения' },
  { id: 'media', name: 'Медии', icon: 'megaphone', about: 'интервюта, реклама, дебати' },
  { id: 'soc', name: 'Общество', icon: 'hand-heart', about: 'пенсии, здраве, образование' },
  { id: 'econ', name: 'Икономика', icon: 'coins', about: 'данъци, региони, енергия и всички прогнози до 20 години' },
  { id: 'state', name: 'Държава', icon: 'landmark', about: 'ред, съд, външна политика, администрация, закони' },
  { id: 'pol', name: 'Политика', icon: 'handshake', about: 'съперници, преговори, партията отвътре' }
];
L.NEED = [3, 8, 15];
L.SEE = ['Виждаш само посоката: дали по-скоро печелиш, или губиш.', 'Виждаш кого печелиш и кого губиш.', 'Виждаш и колко силен е ефектът.', 'Виждаш приблизителни числа.'];
L.STUDY = 4; L.DECIDE = .5; L.DO = .15;
var ISSUE = { welfare: 'soc', health: 'soc', edu: 'soc', tax: 'econ', local: 'econ', green: 'econ', order: 'state', justice: 'state', europe: 'state', digital: 'state' };
var CAT = { field: 'field', money: 'field', media: 'media', buy: 'media', party: 'pol', diplo: 'pol', dark: 'pol' };
function data(S) { var d = G.m(S, 'learn', { p: {}, last: {} }); if (!d.p) d.p = {}; if (!d.last) d.last = {}; return d; }
L.area = function (id) { return G.byId(L.AREAS, id); };
L.areaOf = function (issue) { return ISSUE[issue] || 'pol'; };
L.areaOfAct = function (a) { return (a && CAT[a.cat]) || 'pol'; };
L.points = function (S, id) { var v = +data(S).p[id]; return (isFinite(v) ? Math.max(0, v) : 0) + (G.Engine.diff(S).id === 'easy' ? L.NEED[0] : 0); };
L.level = function (S, id) { var p = L.points(S, id) + 1e-6, n = 0; while (n < 3 && p >= L.NEED[n]) n++; return n; };
L.weakest = function (S) { return L.AREAS.slice().sort(function (a, b) { return L.points(S, a.id) - L.points(S, b.id); })[0].id; };
/* → новата степен, ако е прескочена граница, иначе 0 */
L.add = function (S, id, n, quiet) { var d = data(S), was = L.level(S, id); d.p[id] = Math.round(((+d.p[id] || 0) + n) * 100) / 100; var now = L.level(S, id); if (now > was && !quiet) G.Engine.log(S, L.area(id).icon, 'Познания в „' + L.area(id).name + '“: степен ' + now + ' от 3. ' + L.SEE[now], 'up'); return now > was ? now : 0; };
L.last = function (S, id) { return data(S).last[id] || null; };
L.setLast = function (S, id, x) { data(S).last[id] = x; };

function num(v) { var m = String(v).replace(/[−–]/g, '-').replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').match(/[+-]?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : 0; }
function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; }
function unit(c) { if (c.label === 'Пари' || /€/.test(c.val)) return [10000, 40000]; if (/БВП/.test(c.val)) return [.12, .4]; if (c.label === 'Инерция') return [.35, .9]; if (G.GROUPS.some(function (g) { return g.name === c.label; }) || /групи/.test(c.label)) return [.7, 1.6]; return /,/.test(c.val) ? [.7, 1.8] : [2.1, 5]; }
L.force = function (v, u) { v = Math.abs(v); return v < u[0] ? 1 : v < u[1] ? 2 : 3; };
/* Приблизителен обхват: истинското число винаги е вътре, но не е в средата */
L.range = function (v, dec, key, unitText) {
  var c = v * (.82 + .36 * hash(key + v)), k = Math.pow(10, dec || 0), a = c * .72, b = c * 1.28, step = Math.abs(v) >= 1000 ? Math.pow(10, Math.floor(Math.log(Math.abs(v)) / Math.LN10) - 1) * 5 : Math.abs(v) >= 100 ? 50 : 0;
  function r(x, up) { var z = step ? step : 1 / k, q = Math.abs(x) / z; return (v < 0 ? -1 : 1) * (up ? Math.ceil(q - 1e-9) : Math.floor(q + 1e-9)) * z; }
  var lo = r(a), hi = r(b, true), f = function (x) { return (v < 0 ? '−' : '+') + Math.abs(x).toFixed(step ? 0 : dec || 0).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, step ? '\u00a0' : ''); };
  return (Math.abs(lo - hi) < 1e-9 ? 'около ' + f(hi) : 'от ' + (Math.abs(lo) < 1e-9 ? '0' : f(lo)) + ' до ' + f(hi)) + (unitText || '');
};
/* Цената се знае предварително: пари, енергия и влияние, които даваш */
function isCost(c) { return num(c.val) < 0 && ['Пари', 'Енергия', 'Влияние'].indexOf(c.label) >= 0 || c.label === 'Бюджет годишно'; }
/* chips → списък за показване преди решението. x: {icon, label, tone, val?} ; val липсва при посока, тогава dir ±1 и force 0–3 */
L.blur = function (S, chips, area, lvl) {
  if (lvl === undefined) lvl = L.level(S, area); var cost = chips.filter(isCost), rest = chips.filter(function (c) { return !isCost(c); }), out = [];
  if (!lvl) {
    var up = 0, down = 0, other = []; rest.forEach(function (c) { var g = G.GROUPS.filter(function (x) { return x.name === c.label; })[0], v = num(c.val), w = g ? weight(g.id) : /групи/.test(c.label) ? 1 : 0; if (w) v > 0 ? up += v * w : down -= v * w; else other.push(c); });
    if (up + down > .02) out.push(up > down * 2.2 ? { icon: 'users-round', label: 'Избиратели', tone: 'up', text: 'по-скоро печелиш' } : down > up * 2.2 ? { icon: 'users-round', label: 'Избиратели', tone: 'down', text: 'по-скоро губиш' } : { icon: 'users-round', label: 'Избиратели', tone: '', text: 'едни печелиш, други губиш' });
    other.sort(function (a, b) { return L.force(num(b.val), unit(b)) - L.force(num(a.val), unit(a)); }).slice(0, 2).forEach(function (c) { out.push({ icon: c.icon, label: c.label, tone: c.tone, dir: num(c.val) > 0 ? 1 : -1, force: 0 }); });
  } else rest.sort(function (a, b) { return L.force(num(b.val), unit(b)) - L.force(num(a.val), unit(a)); }).forEach(function (c) { var v = num(c.val); if (!v) return; var x = { icon: c.icon, label: c.label, tone: c.tone, dir: v > 0 ? 1 : -1, force: 0 };
    if (lvl === 2) x.force = L.force(v, unit(c)); if (lvl > 2) x.val = L.range(v, /€/.test(c.val) ? 0 : (String(c.val).match(/,(\d+)/) || ['', ''])[1].length, c.label, /€/.test(c.val) ? ' €' : /% от БВП/.test(c.val) ? '% от БВП' : /%/.test(c.val) ? '%' : ''); out.push(x); });
  return cost.concat(out);
};
var WT = null; function weight(g) { if (!WT) { WT = {}; var t = 0; G.GROUPS.forEach(function (x) { WT[x.id] = 0; }); G.REGIONS.forEach(function (r) { G.GROUPS.forEach(function (x) { var w = r.voters * r.mix[x.id] * r.tk * x.turn; WT[x.id] += w; t += w; }); }); for (var k in WT) WT[k] /= t; } return WT[g] || 0; }
L.odds = function (S, p, area) { return L.level(S, area) > 1 ? Math.round(p * 100) + '% шанс' : p >= .65 ? 'вероятно успява' : p >= .45 ? 'петдесет на петдесет' : 'рисковано'; };
/* Описание с числа: под степен 3 числата стават посоки */
L.text = function (S, s, area) {
  if (L.level(S, area) > 2) return s;
  return String(s).replace(/(?:Шанс[^:.\d]*:?\s*(?:около )?)(\d+)%/g, function (m, p) { return p >= 65 ? 'Шансът е добър' : p >= 45 ? 'Шансът е петдесет на петдесет' : 'Шансът е малък'; }).replace(/(?:около )?([+−])\d+(?:,\d+)?%?/g, function (m, s) { return s === '+' ? 'нагоре' : 'надолу'; });
};

G.Actions.define({ id: 'study', name: 'Учене', cat: 'party', icon: 'graduation-cap', target: 'area', perWeek: 2, cost: { ap: 1, energy: 3 },
  desc: 'Лидерът чете, слуша експерти и разглежда стари кампании. Не носи гласове. С времето виждаш по-ясно какво ще стане, преди да решиш.',
  can: function (S, t) { return !t || L.level(S, t) < 3 ? true : 'Тук вече знаеш достатъчно.'; },
  preview: function (S, t) { return t ? studyText(S, t) : ''; },
  run: function (S, t) { if (!L.area(t)) t = L.weakest(S); var o = L.level(S, t), n = L.add(S, t, L.STUDY, 1); return { text: 'Учене: ' + L.area(t).name + '. ' + (n > o ? 'Вече си на степен ' + n + ' от 3. ' + L.SEE[n] : studyText(S, t)), fx: { xp: 3 }, tone: 'up' }; } });
function studyText(S, t) { var n = L.level(S, t), left = L.NEED[n] - L.points(S, t); if (n > 2) return 'Тук вече знаеш достатъчно.'; var k = Math.ceil(left / L.STUDY - 1e-6); return 'Още ' + G.pl(k, 'занимание', 'занимания') + ' до степен ' + (n + 1) + ' от 3: ' + L.SEE[n + 1].replace('Виждаш', 'ще виждаш'); }
L.studyText = studyText;
/* И решенията учат, но бавно */
G.on('eventChoice', function (S, d) { var s = G.Events.get(d.id); L.add(S, s && s.issue ? L.areaOf(s.issue) : 'pol', L.DECIDE); });
G.on('afterAction', function (S, d) { if (d.id !== 'study') L.add(S, L.areaOfAct(G.Actions.get(d.id)), L.DO); });
/* По време на управлението: същото учене срещу време на лидера */
G.Government.ACTS.push({ id: 'study', r: ['pm', 'partner', 'support', 'opposition'], name: 'Учене', icon: 'graduation-cap', ap: 1, once: true, target: 'area', n: 'Избираш тема и четеш доклади по нея. Преди следващите решения виждаш по-ясно.',
  run: function (S, t) { if (!L.area(t)) t = L.weakest(S); var o = L.level(S, t), n = L.add(S, t, L.STUDY + 1, 1); return { text: 'Учене: ' + L.area(t).name + '. ' + (n > o ? 'Вече си на степен ' + n + ' от 3. ' + L.SEE[n] : studyText(S, t)), fx: { xp: 3 } }; } });
})();
