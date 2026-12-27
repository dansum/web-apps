/* Екран „Съперници“: компас, досиета, матрица. И общо рисуване на сцените attack, exposed, merge, offer. */
(function () {
'use strict';
var U = G.UI, X = G.Rivals, IDS = G.RIVALS.map(function (r) { return r.id; }), view = { sel: 'red', mode: 'rel', log: 'all', open: {}, more: 0 };
function R(S) { return S.m.rivals; }
function sh(S, id) { return S.parties[id].short; }
function dot(S, id, cls) { var p = S.parties[id]; return '<i class="rv-dot ' + (cls || '') + '" style="background:' + p.color + '">' + U.icon(p.icon) + '</i>'; }
function pname(S, id) { return id === 'me' ? G.esc(S.parties.me.name) : S.parties[id].name; }
function tone(n) { return n >= 25 ? 'добри' : n >= 8 ? 'топли' : n > -8 ? 'неутрални' : n > -30 ? 'хладни' : 'враждебни'; }
function poll(S, id) { var a = S.polls && S.polls[0], b = S.polls && S.polls[1]; if (!a || a.s[id] === undefined) return null; return { v: a.s[id], d: b && b.s[id] !== undefined ? a.s[id] - b.s[id] : null, moe: a.moe, w: a.w, house: a.house }; }

/* ---- компас ±20: x = икономика, y = свободи ---- */
function compass(S) {
  var W = 400, H = 380, x = function (v) { return 28 + (v + 20) / 40 * (W - 56); }, y = function (v) { return 24 + (20 - v) / 40 * (H - 48); }, m = R(S), path = m.path || [], o = '', me = S.parties.me;
  o += '<rect x="28" y="24" width="' + (W - 56) + '" height="' + (H - 48) + '" rx="10" class="rv-plane"/>';
  [-10, 10].forEach(function (v) { o += '<path d="M' + x(v) + ' 24V' + (H - 24) + 'M28 ' + y(v) + 'H' + (W - 28) + '" class="rv-grid"/>'; });
  o += '<path d="M' + x(0) + ' 24V' + (H - 24) + 'M28 ' + y(0) + 'H' + (W - 28) + '" class="rv-axis"/>';
  (m.allies || []).forEach(function (a) { var A = S.parties[a.a].pos, B = S.parties[a.b].pos; o += '<path d="M' + x(A[0]) + ' ' + y(A[1]) + 'L' + x(B[0]) + ' ' + y(B[1]) + '" class="rv-ally"/>'; });
  var pts = path.concat([me.pos]); if (pts.length > 1) o += '<path d="M' + pts.map(function (p) { return x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1); }).join('L') + '" class="rv-path"/><circle cx="' + x(pts[0][0]) + '" cy="' + y(pts[0][1]) + '" r="4" class="rv-start"/>';
  var pos = IDS.concat(['me']).filter(function (id) { return !X.isMerged(S, id); }).map(function (id) { var p = poll(S, id), v = p ? p.v : X.pollOf(S, id); return { id: id, x: x(S.parties[id].pos[0]), y: y(S.parties[id].pos[1]), r: 13 + Math.sqrt(Math.max(v, 1)) * 1.9 }; });
  for (var n = 0; n < 30; n++) pos.forEach(function (a, i) { pos.slice(i + 1).forEach(function (b) { var dx = b.x - a.x || .1, dy = b.y - a.y, d = Math.hypot(dx, dy), min = (a.r + b.r) * .9; if (d < min) { var k = (min - d) / d / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }); });
  o += '<text transform="translate(17 ' + y(0) + ') rotate(-90)" text-anchor="middle">повече държава</text><text transform="translate(' + (W - 17) + ' ' + y(0) + ') rotate(90)" text-anchor="middle">повече пазар</text><text x="' + W / 2 + '" y="17" text-anchor="middle">повече лична свобода</text><text x="' + W / 2 + '" y="' + (H - 7) + '" text-anchor="middle">повече ред и традиция</text>';
  pos.forEach(function (p) { var P = S.parties[p.id], me = p.id === 'me', cx = G.clamp(p.x, 24, W - 24), cy = G.clamp(p.y, 30, H - 34);
    o += '<g class="rv-node' + (p.id === view.sel ? ' on' : '') + (me ? ' me' : '') + '"' + (me ? '' : ' data-sel="' + p.id + '" role="button" tabindex="0"') + ' aria-label="' + (me ? 'Твоята партия' : P.name) + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + p.r + '" fill="' + P.color + '"/><svg x="' + (cx - 9) + '" y="' + (cy - 9) + '" width="18" height="18" viewBox="0 0 24 24" class="rv-i">' + (G.ICONS[P.icon] || '') + '</svg></g>'; });
  return '<svg class="rv-map" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="Политически компас">' + o + '</svg>';
}

function badges(S, id) {
  var m = R(S), b = [], mg = X.isMerged(S, id), al = X.allyOf(S, id), left;
  if (mg) b.push(['layers', 'в листите на ' + (mg.into === 'me' ? 'твоята партия' : '„' + S.parties[mg.into].name + '“'), '']);
  if (m.pacts[id]) { left = m.until[id] - (S.cycle * 100 + S.week); b.push(['shield', (m.pacts[id] === 'joint' ? 'обща позиция' : 'пакт') + ', още ' + G.pl(left, 'седмица', 'седмици'), 'up']); }
  if (m.redlines.indexOf(id) >= 0) b.push(['x', 'червена линия', 'down']);
  if (al) b.push(['handshake', 'съюз с „' + S.parties[al].name + '“', '']);
  return b.length ? '<ul class="chips">' + b.map(function (x) { return '<li class="chip ' + x[2] + '">' + U.icon(x[0]) + '<span>' + x[1] + '</span></li>'; }).join('') + '</ul>' : '';
}
function list(S) {
  return '<ul class="rv-list">' + IDS.slice().sort(function (a, b) { return X.pollOf(S, b) - X.pollOf(S, a); }).map(function (id) { var p = poll(S, id), r = X.rel(S, 'me', id), mg = X.isMerged(S, id), il = (R(S).intel[id] || {}).lvl || 0;
    return '<li><button type="button" id="rv-l-' + id + '" data-sel="' + id + '"' + (id === view.sel ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + dot(S, id) + '<span class="rv-n"><b>' + S.parties[id].name + '</b><small>' + (mg ? 'в обща листа' : tone(r) + ' отношения (' + G.sign(r) + ')') + (il ? ', досие ' + il + '/3' : '') + '</small></span><span class="rv-p"><b>' + (mg ? '–' : p ? G.pct(p.v) : '?') + '</b>' + (p && p.d !== null && !mg ? '<small class="' + (p.d > 0 ? 'up' : p.d < 0 ? 'down' : '') + '">' + G.sign(p.d, 1) + '</small>' : '') + '</span></button></li>'; }).join('') + '</ul>';
}

function temper(S, id) {
  var y = X.style(S, id), o = [];
  o.push(y.attack >= .8 ? 'нападат често' : y.attack >= .45 ? 'нападат, когато има смисъл' : 'рядко нападат'); o.push(y.ground >= .8 ? 'силни на терен' : y.ground >= .5 ? 'средно активни на терен' : 'слаби на терен'); o.push(y.media >= .8 ? 'живеят в медиите' : y.media >= .5 ? 'редовно в медиите' : 'рядко в медиите');
  var t = o.join(', '); return t.charAt(0).toUpperCase() + t.slice(1) + '.';
}
function unknown(l) { return '<span class="rv-unk">' + U.icon('lock') + 'неизвестно, нужно е досие ' + l + '</span>'; }
function kv(l, v) { return '<div><dt>' + l + '</dt><dd>' + v + '</dd></div>'; }
function intel(S, id) {
  var i = X.intel(S, id), o = '';
  o += kv('Доверие в тях', i.lvl >= 1 ? '<b>' + Math.round(i.trust) + '</b> от 100' : unknown(1)) + kv('Единство', i.lvl >= 1 ? '<b>' + Math.round(i.unity) + '</b> от 100' : unknown(1)) + kv('Каса', i.lvl >= 1 ? '<b>' + G.eur(i.money) + '</b>' : unknown(1));
  o += kv('Най-добра тема срещу тях', i.lvl >= 1 ? (i.issue.v > .03 ? '<b>' + G.byId(G.ISSUES, i.issue.id).name + '</b>' : 'няма ясна разлика') : unknown(1));
  o += kv('Какво крият', i.lvl >= 2 ? '<b>' + i.skeleton.name + '</b> (' + ['дребно', 'сериозно', 'тежко'][i.skeleton.size - 1] + '). ' + i.skeleton.text : unknown(2));
  o += kv('Дългосрочна тенденция', i.lvl >= 2 ? (i.drift > .05 ? 'бавно растат' : i.drift < -.05 ? 'бавно губят хора' : 'без ясна посока') : unknown(2)) + kv('От кого се боят', i.lvl >= 2 && i.threat ? pname(S, i.threat) : unknown(2));
  o += kv('Основен ход тази седмица', i.lvl >= 3 ? (i.plan ? '<b>' + X.planName(S, i.plan) + '</b>' : 'сведенията са остарели, обнови досието') : unknown(3));
  return '<dl class="rv-kv">' + o + '</dl>' + (i.at ? '<p class="small muted">Последно обновено: седмица ' + (i.at % 100) + '. Планът се вижда до четири седмици след това.</p>' : '');
}
function stances(S, id) {
  var A = S.parties[id].issues, B = S.parties.me.issues; return '<ul class="rv-st">' + G.ISSUES.map(function (i) { var a = A[i.id], b = B[i.id], d = Math.abs(a - b), pc = function (v) { return (v + 2) / 4 * 100; };
    return '<li tabindex="0" data-tip="' + G.esc('Наляво: ' + i.lo + '. Надясно: ' + i.hi + '. Те: ' + G.sign(a, 1) + ', ти: ' + G.sign(b, 1) + '.') + '"><span>' + U.icon(i.icon) + i.name + '</span><i class="rv-tr"><i class="rv-gap" style="left:' + Math.min(pc(a), pc(b)) + '%;width:' + d * 25 + '%"></i><i class="rv-mk" style="left:' + pc(b) + '%;background:' + S.parties.me.color + '"></i><i class="rv-mk th" style="left:' + pc(a) + '%;background:' + S.parties[id].color + '"></i></i><em>' + (d < .5 ? 'близо' : d < 1.5 ? 'разлика' : 'далеч') + '</em></li>'; }).join('') + '</ul>';
}
function costTxt(S, c) { var o = []; if (c.ap) o.push(G.pl(c.ap, 'единица време', 'единици време')); if (c.money) o.push(G.eur(c.money)); if (c.infl) o.push(G.pl(c.infl, 'точка влияние', 'точки влияние')); if (c.energy) o.push(Math.round(c.energy) + ' енергия'); return o.join(', ') || 'без разход'; }
function actions(S, id) {
  if (S.phase !== 'campaign') return '<p class="muted">Кампанията приключи. Досието остава за преговорите.</p>';
  var L = G.Actions.list.filter(function (a) { return a.target === 'rival' && (!a.show || a.show(S)); }), cats = [['diplo', 'Дипломация'], ['media', 'Открит сблъсък'], ['dark', 'Рискови']], rest = L.filter(function (a) { return !cats.some(function (c) { return c[0] === a.cat; }); });
  if (rest.length) cats.push(['', 'Друго']);
  return cats.map(function (c) { var l = c[0] ? L.filter(function (a) { return a.cat === c[0]; }) : rest; if (!l.length) return '';
    return '<h4>' + c[1] + '</h4>' + (c[0] === 'dark' ? '<div class="row">' + U.btn('Как е в действителност', 'data-cdx="risky"', { icon: 'book-open' }) + '</div>' : '') + '<ul class="rv-acts">' + l.map(function (a) { var ok = G.Actions.can(S, a, id), pv = ''; try { pv = a.preview ? a.preview(S, id) : ''; } catch (e) { pv = ''; }
      return '<li><div class="rv-ab"><button type="button" id="rv-a-' + a.id + '" data-act="' + a.id + '"' + (ok === true ? '' : ' aria-disabled="true"') + '>' + U.icon(a.icon) + '<span><b>' + a.name + '</b><small>' + costTxt(S, G.Actions.cost(S, a, id)) + '</small></span></button><button type="button" class="rv-info" id="rv-i-' + a.id + '" data-info="' + a.id + '" aria-expanded="' + !!view.open[a.id] + '" aria-label="Какво прави: ' + a.name + '">' + U.icon('info') + '</button></div>' + (view.open[a.id] ? '<div class="rv-det"><p>' + a.desc + '</p>' + (typeof pv === 'string' ? (pv ? '<p>' + G.Learn.text(S, pv, G.Learn.areaOfAct(a)) + '</p>' : '') : U.hint(S, pv, G.Learn.areaOfAct(a))) + U.clear(S, G.Learn.areaOfAct(a)) + '</div>' : '') + (ok === true ? '' : '<p class="rv-why">' + ok + '</p>') + '</li>'; }).join('') + '</ul>'; }).join('');
}
function mergeInfo(S, id) {
  if (S.phase !== 'campaign' || X.isMerged(S, id) || X.pollOf(S, id) >= 9) return '';
  return '<details class="rv-merge"><summary>Условия за обща листа</summary><ul>' + X.mergeCan(S, id).map(function (c) { return '<li class="' + (c[1] ? 'up' : 'down') + '">' + U.icon(c[1] ? 'check' : 'x') + '<span>' + c[0] + (c[2] ? ' <small class="muted">(' + c[2] + ')</small>' : '') + '</span></li>'; }).join('') + '</ul></details>';
}
function logRows(S, l, who) { return l.length ? '<ul class="rv-log">' + l.map(function (x) { return '<li><span class="num">седм. ' + x.w + '</span>' + (who ? dot(S, x.pid, 's') : U.icon(x.icon)) + '<p>' + (who ? '<b>' + S.parties[x.pid].name + ':</b> ' : '') + x.text + '</p></li>'; }).join('') + '</ul>' : '<p class="muted small">Още няма забелязани ходове.</p>'; }

function dossier(S) {
  var id = view.sel, P = S.parties[id], D = G.byId(G.RIVALS, id), p = poll(S, id), cp = X.compat(S, 'me', id), r = X.rel(S, 'me', id);
  var gs = Object.keys(P.aff).sort(function (a, b) { return P.aff[b] - P.aff[a]; }), nm = function (g) { return G.byId(G.GROUPS, g).name; }, reg = Object.keys(D.reg).sort(function (a, b) { return D.reg[b] - D.reg[a]; });
  return '<article class="card rv-dos" id="rvDos"><header>' + (U.figure ? '<span class="rv-fig">' + U.figure(S, id, 80) + '</span>' : dot(S, id, 'xl')) + '<div><h2>' + P.name + '</h2><p>' + P.leader + '. <span class="muted">' + P.slogan + '</span></p></div></header>' + badges(S, id) +
    '<ul class="rv-top"><li><span>Проучване</span><b>' + (p ? G.pct(p.v) : 'няма') + '</b><small>' + (p ? '±' + G.pct(p.moe || 0) + ', седмица ' + p.w : 'поръчай проучване') + '</small></li><li><span>Отношения</span><b>' + G.sign(r) + '</b><small>' + tone(r) + '</small></li><li><span>За коалиция</span><b>' + cp + '</b><small>' + (cp >= 60 ? 'възможен партньор' : cp >= 42 ? 'трудно, но може' : 'почти изключено') + '</small></li></ul>' +
    '<div class="rv-cols"><section><h3>Какво знаем</h3>' + intel(S, id) + '<h3>Характер</h3><p>' + temper(S, id) + '</p><p class="small"><span class="muted">Опора:</span> ' + gs.slice(0, 3).map(nm).join(', ') + '.<br><span class="muted">Трудно убеждават:</span> ' + gs.slice(-2).map(nm).join(', ') + '.<br><span class="muted">Крепости:</span> ' + reg.slice(0, 5).map(function (x) { return G.region(+x).name; }).join(', ') + '.</p><h3>Последни ходове</h3>' + logRows(S, X.log(S, id).slice(0, 5)) + '</section>' +
    '<section><h3>Какво можеш да направиш</h3>' + actions(S, id) + mergeInfo(S, id) + '</section></div>' +
    '<h3>Позиции: те и ти</h3><p class="rv-leg small"><span><i class="rv-mk th" style="background:' + P.color + '"></i>' + P.name + '</span><span><i class="rv-mk" style="background:' + S.parties.me.color + '"></i>твоята партия</span></p>' + stances(S, id) + '</article>';
}
function matrix(S) {
  var L = ['me'].concat(IDS).filter(function (id) { return !X.isMerged(S, id); }), rel = view.mode === 'rel';
  return '<section class="card rv-mx"><h2>Кой с кого се разбира</h2><div class="tabs" role="group" aria-label="Изглед на матрицата"><button type="button" id="rv-m-rel" data-mode="rel" aria-pressed="' + rel + '">Отношения</button><button type="button" id="rv-m-com" data-mode="com" aria-pressed="' + !rel + '">Съвместимост за коалиция</button></div><p class="small muted">' + (rel ? 'От −100 (война) до +100 (съюз). Ударите ги развалят, срещите ги поправят.' : 'От 0 до 100: близост по идеи, отношения и червени линии. Под 42 рядко се стига до подпис.') + '</p><table><thead><tr><th></th>' + L.map(function (b) { return '<th scope="col" title="' + pname(S, b) + '">' + dot(S, b, 's') + '<span>' + (b === 'me' ? 'Ти' : G.esc(sh(S, b))) + '</span></th>'; }).join('') + '</tr></thead><tbody>' +
    L.map(function (a) { return '<tr><th scope="row">' + dot(S, a, 's') + '<span>' + (a === 'me' ? 'Ти' : G.esc(sh(S, a))) + '</span></th>' + L.map(function (b) { if (a === b) return '<td class="nil" aria-hidden="true"></td>'; var v = Math.round(rel ? X.rel(S, a, b) : X.compat(S, a, b)), k = rel ? v / 60 : (v - 45) / 40, al = X.allied(S, a, b); return '<td class="' + (k > 0 ? 'p' : 'm') + (al ? ' al' : '') + '" style="--k:' + Math.round(Math.min(1, Math.abs(k)) * 42) + '%">' + (rel ? G.sign(v) : v) + (al ? '<span class="rv-sr"> съюз</span>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></section>';
}
function render(root, S, arg) {
  if (arg && S.parties[arg] && IDS.indexOf(arg) >= 0) { view.sel = arg; U.arg = null; }
  var l = X.log(S); if (view.log === 'me') l = l.filter(function (x) { return x.to === 'me'; }); if (view.log === 'big') l = l.filter(function (x) { return ['siren', 'crown', 'users', 'trending-up', 'wallet', 'handshake', 'layers', 'refresh-cw'].indexOf(x.icon) >= 0; });
  var pl = S.polls && S.polls[0];
  root.innerHTML = '<h1>Съперници</h1><div class="rv-main"><div class="rv-side"><section class="card rv-f1"><h2>Компас</h2>' + compass(S) + '<p class="small muted">Размерът показва дела ' + (pl ? 'в последното проучване' : 'по груба оценка, още няма проучване') + '. Пунктирът е твоят път.' + ((R(S).allies || []).length ? ' Линиите свързват съюзници.' : '') + '</p></section><section class="card"><h2>Партиите</h2>' + (pl ? '' : '<p class="small muted">Още няма проучване, затова дяловете не са известни.</p>') + list(S) + '</section></div>' + dossier(S) + '</div>' + matrix(S) +
    '<section class="card rv-f1"><h2>Ходове на съперниците</h2><div class="tabs" role="group" aria-label="Филтър">' + [['all', 'Всички'], ['me', 'Срещу теб и с теб'], ['big', 'Обрати']].map(function (t) { return '<button type="button" id="rv-f-' + t[0] + '" data-log="' + t[0] + '" aria-pressed="' + (view.log === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' + logRows(S, l.slice(0, view.more ? 60 : 10), true) + (l.length > 10 ? U.btn(view.more ? 'Покажи по-малко' : 'Покажи още', 'id="rv-more"', { cls: 'ghost', icon: 'list' }) : '') + '</section>';
  U.folds(root, [['.rv-f1', 'rvf'], ['.rv-mx', 'rvm']]);
  function sel(b) { view.sel = b.dataset.sel; U.refresh(); var d = document.getElementById('rvDos'); if (d && d.getBoundingClientRect().top > innerHeight * .55) d.scrollIntoView({ block: 'start' }); }
  U.on(root, 'click', '[data-sel]', sel); U.on(root, 'keydown', 'g[data-sel]', function (b, e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(b); } });
  U.on(root, 'click', '[data-mode]', function (b) { view.mode = b.dataset.mode; U.refresh(); }); U.on(root, 'click', '[data-log]', function (b) { view.log = b.dataset.log; U.refresh(); });
  U.on(root, 'click', '[data-info]', function (b) { view.open[b.dataset.info] = !view.open[b.dataset.info]; U.refresh(); }); U.on(root, 'click', '#rv-more', function () { view.more = !view.more; U.refresh(); });
  U.on(root, 'click', '[data-act]', function (b) { var a = G.Actions.get(b.dataset.act), id = view.sel, ok = G.Actions.can(S, a, id); if (ok !== true) return U.toast(ok, 'down');
    if (a.cat === 'dark') return U.confirm(a.name, a.desc + '<br><br><b>' + a.preview(S, id) + '</b><br>Рискът сега е ' + Math.round(S.risk) + ' от 100. Истината може да излезе наяве до девет седмици, а понякога и след вота.', 'Поемам риска', function () { U.act(a.id, id); }, 'danger'); U.act(a.id, id); });
}
U.screen({ id: 'rivals', name: 'Съперници', icon: 'swords', order: 60, phases: ['campaign', 'coalition', 'government'], badge: function (S) { var w = S.cycle * 100 + S.week - 1; return S.phase === 'campaign' ? (R(S).log || []).filter(function (l) { return l.to === 'me' && l.icon === 'swords' && l.c * 100 + l.w === w; }).length || '' : ''; }, render: render });

/* ---- сцени ---- */
function sceneRender(root, S, it, done) {
  function paint() {
    var s = X.scene(S, it), d = it.done, p = s.pid && S.parties[s.pid];
    root.classList.add('rv-scene');
    root.innerHTML = '<header>' + (p ? dot(S, s.pid, 'xl') : '<i class="rv-dot xl alert">' + U.icon(s.icon) + '</i>') + '<div><p class="muted">' + s.kind + (s.power ? ', сила на удара: ' + (s.power > 1.5 ? 'голяма' : s.power > 1.1 ? 'средна' : 'малка') : '') + '</p><h1>' + s.title + '</h1></div></header>' +
      (it.type === 'attack' ? '<blockquote>' + s.text + (it.h.kind !== 'smear' ? '<footer>' + p.leader + ', „' + p.name + '“</footer>' : '') + '</blockquote>' : '<p class="rv-lead">' + s.text + '</p>') +
      (d ? '<div class="rv-res ' + d.tone + '" role="status"><h2>' + U.icon(d.ok ? 'check' : 'triangle-alert') + d.label + '</h2><p>' + d.text + '</p>' + (d.base ? '<p class="small muted">От самото разкритие:</p>' + U.chips(S, d.base) + '<p class="small muted">От отговора:</p>' : '') + U.chips(S, d.fx) + '</div>' + U.btn('Продължи', 'data-next', { icon: 'arrow-right', cls: 'primary big' })
        : '<p class="muted">' + (s.hint || 'Всеки отговор си има цена, виж я под него.') + (s.groups ? ' Ударът е насочен към: ' + s.groups.map(function (g) { return G.byId(G.GROUPS, g).name.toLowerCase(); }).join(', ') + '.' : '') + '</p>' + (s.base ? U.chips(S, s.base) : '') + '<div class="rv-opts">' + s.options.map(function (o) { return '<button type="button" data-opt="' + o.id + '"><span class="rv-oh">' + U.icon(o.icon) + '<b>' + o.label + '</b>' + (o.chance !== undefined ? '<em>' + G.Learn.odds(S, o.chance, 'pol') + '</em>' : '') + '</span><span>' + o.desc + '</span>' + U.hint(S, o.fx, 'pol', 'span') + (o.bad && !G.Meta.hideFx(S) ? '<span class="small muted">Ако не успее:</span>' + U.hint(S, o.bad, 'pol', 'span') : '') + '</button>'; }).join('') + '</div>' + U.clear(S, 'pol'));
  }
  paint(); U.on(root, 'click', '[data-opt]', function (b) { if (it.done) return; X.answer(S, it, b.dataset.opt); if (G.save) G.save(S); if (G.sound) G.sound(it.done.ok ? 'good' : 'bad'); paint(); root.scrollTop = 0; var n = root.querySelector('[data-next]'); if (n) n.focus(); }); U.on(root, 'click', '[data-next]', function () { root.classList.remove('rv-scene'); done(); });
}
function spans(S, fx) { var l = G.fx.list(S, fx); return l.length ? '<span class="chips">' + l.map(function (c) { return '<span class="chip ' + c.tone + '">' + U.icon(c.icon) + '<span>' + c.label + '</span><b>' + c.val + '</b></span>'; }).join('') + '</span>' : ''; }
['attack', 'exposed', 'merge', 'offer'].forEach(function (t) { G.scenes[t].render = sceneRender; });
})();
