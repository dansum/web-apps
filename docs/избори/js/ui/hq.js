/* Щаб: най-важното, каталог на действията с избор на цел, проучване, каса, дневник. Състояние на екрана: S.m.hq.
   Други модули могат да добавят съвет: G.UI.advice.push(fn(S) -> null | {p:0–100, icon, text, why, btn, act, t} | {..., screen:'media'}) */
(function () {
'use strict';
if (!G.UI) return;
var U = G.UI, R = G.RULES, F = U.field, find = '';
U.advice = U.advice || [];
var CATS = [['field', 'Терен'], ['media', 'Медии'], ['party', 'Партия'], ['money', 'Пари'], ['diplo', 'Дипломация'], ['dark', 'Рискови']];
var KIND = { region: 'Район', group: 'Група', issue: 'Тема', rival: 'Съперник' };
function st(S) { var u = G.m(S, 'hq', {}); u.cat = u.cat || 'field'; u.tgt = u.tgt || {}; u.sort = u.sort || 'gain'; u.view = u.view || 'list'; u.log = u.log || 'all'; return u; }
function acts(S, cat) { var ix = CATS.map(function (c) { return c[0]; }); return F.shown(S).filter(function (a) { return cat === 'all' || a.cat === cat; }).map(function (a, i) { return [a, i]; }).sort(function (x, y) { return ix.indexOf(x[0].cat) - ix.indexOf(y[0].cat) || x[1] - y[1]; }).map(function (x) { return x[0]; }); }
function cur(S, u) { var l = acts(S, u.cat), a = G.byId(l, u.act); if (!a) { a = l[0]; u.act = a && a.id; } return a; }
function target(S, u, a, RG) { if (!a || !KIND[a.target]) return undefined; var t = u.tgt[a.target], l = F.targets(a);
  if (l.indexOf(t) < 0) { var best = -1e9; l.forEach(function (x) { var g = F.gain(S, a, x, RG), v = g ? g.nat * (a.target === 'region' && +x === 32 ? .5 : 1) : 0; if (F.can(S, a, x) === true) v += 1; if (!g && a.target === 'region') v += G.region(x).seats / 100; if (v > best) { best = v; t = x; } }); u.tgt[a.target] = t; } return t; }
function hasScreen(id) { return U.visible().some(function (s) { return s.id === id; }); }
function pollAct(S) { return F.shown(S).filter(function (a) { return /poll/.test(a.id); })[0]; }

/* ---- Най-важното сега ---- */
function advice(S) {
  var o = [], me = S.parties.me, left = S.weeks - S.week + 1, off = G.Engine.isOfficial(S), q = S.polls[0], w; function add(p, icon, text, why, x) { o.push(Object.assign({ p: p, icon: icon, text: text, why: why }, x || {})); }
  if (S.queue.length) add(100, 'siren', 'Чака те ситуация', 'Докато не я решиш, няма други действия.', { scene: 1, btn: 'Отвори' });
  else if (S.ap < 1) add(95, 'skip-forward', 'Времето за седмицата свърши', 'Прегледай екипа, рекламите и касата и приключи седмицата.', { end: 1, btn: 'Край' });
  if (S.energy < 35) add(88 - S.energy / 2, 'battery-medium', 'Лидерът е на изчерпване: ' + Math.round(S.energy) + ' енергия', (G.Actions.form(S) < .97 ? 'Действията дават само ' + Math.round(100 * G.Actions.form(S)) + '% от ефекта си, а рискът от гаф расте.' : 'Още малко и действията ще губят от ефекта си.'), { act: 'rest', btn: 'Почивка' });
  var net = G.sum(G.Engine.income(S).map(function (r) { return r.v; }));
  if (S.money + net * Math.min(left, 3) < 0) add(86, 'wallet', 'Парите стигат за по-малко от ' + G.pl(Math.max(1, Math.ceil(S.money / Math.max(1, -net))), 'седмица', 'седмици'), 'Празна каса сваля доверието и единството.', { act: 'fund', btn: 'Набери пари' });
  else if (S.money < 9000) add(60, 'wallet', 'В касата има само ' + G.eur(S.money), 'Един митинг в голям град струва повече.', { act: 'fund', btn: 'Набери пари' });
  if (S.spent > R.SPEND_CAP * .7) add(S.spent > R.SPEND_CAP * .9 ? 92 : 64, 'gavel', 'До законовия таван остават ' + G.eur(Math.max(0, R.SPEND_CAP - S.spent)), 'Изхарчени са ' + Math.round(100 * S.spent / R.SPEND_CAP) + '% от позволеното за кампанията.', {});
  if (me.trust < 42) add(74 - me.trust / 2, 'shield-check', 'Доверието е ниско: ' + Math.round(me.trust), 'То тежи във всички групи, в даренията и в преговорите. Внимавай с рисковите ходове.', {});
  if (me.unity < 45) add(72 - me.unity / 2, 'users', 'Партията се пука: единство ' + Math.round(me.unity), 'При ниско единство хора напускат, а вотът спада.', { act: 'team', btn: 'Свикай хората' });
  if (S.risk >= 35) add(40 + S.risk / 2, 'shield-alert', 'Риск от скандал: ' + Math.round(S.risk) + ' от 100', 'Пада с по 1,5 на седмица. Всяко съмнително решение го качва.', {});
  if (q && q.s.me > 2.8 && q.s.me < 5.2 && left < S.weeks * .6) add(78, 'triangle-alert', 'На ръба на прага: ' + G.pct(q.s.me), 'Под 4% мястото в парламента изчезва. Грешката на проучването е ±' + String(F.moe(q, 'me').toFixed(1)).replace('.', ',') + ' пункта.', {});
  var un = G.REGIONS.filter(function (r) { return r.seats && !(me.org[r.id] > 0); }).sort(function (a, b) { return b.seats - a.seats; }), noseats = G.sum(un.map(function (r) { return r.seats; }));
  if (un.length && !off && un[0].seats >= 6) add(58 - S.week, 'network', 'Няма структура ' + G.v(U.regionName(un[0].id)), G.pl(un[0].seats, 'място', 'места') + ' в района. Общо ' + noseats + ' от 240 места са в райони, където още те няма.', { act: 'org', t: un[0].id, btn: 'Изгради' });
  var toOff = S.weeks - R.OFFICIAL_WEEKS + 1 - S.week;
  if (toOff > 0 && toOff <= 4) add(62, 'calendar', 'След ' + G.pl(toOff, 'седмица', 'седмици') + ' започва извеждането на вота', 'Работи само в райони със структура и умножава гласовете, които вече имаш. Запази пари и енергия.', { act: 'org', btn: 'Структури' });
  if (toOff > 0 && toOff <= 2 && hasScreen('media') && G.Media.live(S).length < 5) add(66, 'tv', toOff === 1 ? 'Последна седмица за запазване на реклама' : 'Рекламното време за финала се запазва сега', 'През последните четири седмици новите реклами излизат двойно по-скъпо и местата са малко. Договорената сега реклама върви на старата цена.', { screen: 'media', tab: 'ads', btn: 'Реклама' });
  if (off) { var g = G.REGIONS.filter(function (r) { return (me.org[r.id] || 0) > 0 && ((S.gotv[r.id] || {}).me || 0) < 8; }).sort(function (a, b) { return b.seats * (1 + (me.org[b.id] || 0)) - a.seats * (1 + (me.org[a.id] || 0)); }); if (g.length) add(80, 'vote', 'Изведи хората си до урните: ' + U.regionName(g[0].id), G.V(G.pl(g.length, 'район', 'района')) + ' имаш структура, а мобилизацията е слаба.', { act: 'gotv', t: g[0].id, btn: 'Мобилизирай' }); }
  var pa = pollAct(S), age = q ? S.week - q.w : 99, px = pa ? { act: pa.id, btn: 'Поръчай' } : hasScreen('media') ? { screen: 'media', btn: 'Медии' } : null;
  if (px && !q && S.week >= 2) add(54, 'chart-line', 'Караш без проучване', 'Оценките по райони са по крепости, а не по твоя реален резултат.', px); else if (px && q && age >= 4) add(46, 'chart-line', 'Последното проучване е отпреди ' + G.pl(age, 'седмица', 'седмици'), 'Съперниците също се местят. Решаваш по стари числа.', px);
  var pc = S.m.people && S.m.people.cands, dl = S.weeks - R.OFFICIAL_WEEKS - S.week; if (pc && hasScreen('party') && dl >= 0 && dl <= 6) { var no = G.REGIONS.filter(function (r) { return r.seats && !pc[r.id]; }); if (no.length) add(76 - dl * 3, 'user-plus', 'Без водач на листа: ' + G.pl(no.length, 'район', 'района'), dl ? 'Листите се затварят след ' + G.pl(dl + 1, 'седмица', 'седмици') + '.' : 'Това е последната седмица за листите.', { screen: 'party', tab: 'lists', btn: 'Листи' }); }
  var hot = G.ISSUES.slice().sort(function (a, b) { return S.salience[b.id] - S.salience[a.id]; })[0];
  if (S.salience[hot.id] > 1.35) { var is = me.issues[hot.id]; add(is ? 44 : 52, hot.icon, 'Всички говорят за темата „' + hot.name + '“', 'Тежи ' + S.salience[hot.id].toFixed(1).replace('.', ',') + ' пъти повече от обичайното. Твоята позиция: ' + (is ? (is > 0 ? hot.hi : hot.lo) : 'неутрална') + '.', hasScreen('program') ? { screen: 'program', btn: 'Програма' } : {}); }
  if (S.ap > 0 && !S.queue.length) { var RG = F.regions(S), best = null; F.shown(S).filter(function (a) { return a.cat !== 'dark'; }).forEach(function (a) { (F.targets(a).length ? F.targets(a) : [undefined]).forEach(function (t) { var g = F.gain(S, a, t, RG); if (!g || !g.nat || F.can(S, a, t) !== true) return; var v = g.nat / Math.max(1, G.Actions.cost(S, a, t).ap); if (!best || v > best.v) best = { v: v, a: a, t: t, g: g.nat }; }); });
    if (best) add(30, 'zap', 'Най-много за единица време: ' + best.a.name + (best.t === undefined ? '' : ', ' + F.name(S, best.a.target, best.t)), 'Очаквано ' + G.sign(best.g, 2) + ' п.п. в страната по последните данни. Не брои структурите, мобилизацията и вредата за съперниците.', { act: best.a.id, t: best.t, btn: 'Избери' }); }
  if (S.money < 60000 && !S.used.fund) add(28, 'hand-coins', 'Дарителска вечер още не е правена тази седмица', 'Приходът зависи от доверието: сега е ' + Math.round(me.trust) + '.', { act: 'fund', btn: 'Избери' });
  if (S.cycle === 1 && S.week <= 8 && S.m.people && !S.m.people.bg && hasScreen('party')) add(S.week < 2 ? 40 : 71, 'star', 'Избери откъде идва лидерът ти', 'Биографията дава предимство за цялата кампания. До нея са уменията, които купуваш с опит.', { screen: 'party', tab: 'lead', btn: 'Избери' });
  if (S.polls.length > 1 && S.polls[0].w >= S.week - 1) { var mv = null; S.order.forEach(function (p) { if (p === 'me' || p === 'oth' || S.polls[1].s[p] === undefined) return; var d = S.polls[0].s[p] - S.polls[1].s[p]; if (Math.abs(d) >= 3 && (!mv || Math.abs(d) > Math.abs(mv.d))) mv = { p: p, d: d }; }); if (mv) add(58, mv.d > 0 ? 'trending-up' : 'trending-down', '„' + S.parties[mv.p].name + '“: ' + G.sign(mv.d, 1) + ' п.п. между две проучвания', mv.d > 0 ? 'Виж откъде печелят, преди да вземат и от теб.' : 'Избирателите им си търсят нова партия.', hasScreen('rivals') ? { screen: 'rivals', btn: 'Виж' } : {}); }
  var pp = S.m.people, md = S.m.media, ev = S.m.events || {};
  if (pp && hasScreen('party')) { var sk = G.People.SKILLS.filter(function (k) { return G.People.canSkill(S, k.id) === true; }).length; if (sk) add(sk > 2 ? 64 : 48, 'star', 'Имаш опит за ново умение: ' + S.xp, 'Уменията важат до края на кампанията. Колкото по-рано, толкова повече седмици работят.', { screen: 'party', tab: 'lead', btn: 'Умения' });
    var dm = pp.factions.filter(function (f) { return f.dem && f.dem.st === 'new'; }); if (dm.length) add(70, 'messages-square', G.byId(G.People.FACTIONS, dm[0].id).name + ' чакат отговор', 'Течение в партията иска нещо от теб. Мълчанието сваля настроението им.', { screen: 'party', tab: 'fac', btn: 'Отговори' }); }
  if (md && hasScreen('program') && S.week >= 2 && !(md.pledges || []).length) add(S.week <= 8 ? 61 : 36, 'flag', 'Нямаш знаково обещание', S.week <= 8 ? 'До три на кампания. Дадени до седмица 8, работят с пълна сила. Всяко струва пари в сметката.' : 'Още може, но с по-слаб ефект.', { screen: 'program', tab: { tab: 'pled' }, btn: 'Обещания' });
  (ev.promises || []).filter(function (x) { return x.state === 'open' && x.c === S.cycle && x.due - S.week <= 2; }).slice(0, 1).forEach(function (x) { add(72, 'hourglass', 'Наближава срок: ' + x.text, x.due <= S.week ? 'Последна седмица.' : 'Остават ' + G.pl(x.due - S.week, 'седмица', 'седмици') + '.', hasScreen('story') ? { screen: 'story', btn: 'Истории' } : {}); });
  U.advice.forEach(function (f) { try { var x = f(S); if (x) o = o.concat(x); } catch (e) { console.error(e); } });
  /* режимът за час скрива действия и екрани: съветите за тях също не излизат. Предупрежденията за състоянието остават без бутон */
  o = o.filter(function (x) { if (x.screen && !hasScreen(x.screen)) return false; return !x.act || G.byId(F.shown(S), x.act) || ['rest', 'team'].indexOf(x.act) >= 0 || (x.act === 'fund' && x.p > 50); });
  o.sort(function (a, b) { return b.p - a.p; }); return o.slice(0, 4);
}
function carryHTML(S) {
  var c = S.m.carry; if (!c || c.c !== S.cycle || S.week > 2) return '';
  return '<section class="card"><h2>Какво остана от миналия вот</h2><p>Взе <b>' + G.pct(c.from) + '</b>. Тръгваш с <b>' + G.pct(c.to) + '</b>: симпатиите избледняват, а съперниците не са спали.</p><ul class="carry">' + c.rows.map(function (r) { return '<li><span>' + r.n + '</span><b class="num ' + (r.v < 0 ? 'down' : 'up') + '">' + G.sign(r.v, 1) + ' п.п.</b></li>'; }).join('') + '</ul></section>';
}
function weekHTML(S) {
  var W = S.m.week; if (!W || W.c !== S.cycle || W.w !== S.week - 1) return ''; var a = W.a, b = W.b;
  function it(icon, name, v, d, dig, eur) { var r = a && Math.round(d * 10) / 10; return '<li' + (eur && U.phone() ? ' style="grid-column:1/-1"' : '') + '>' + U.icon(icon) + '<span>' + name + '</span><b>' + v + '</b>' + (r ? '<i style="white-space:nowrap" class="' + (r > 0 ? 'up' : 'down') + '">' + (eur ? (r > 0 ? '+' : '') + G.eur(r) : G.sign(r, dig)) + '</i>' : (a && a.first && name.indexOf('Дял') < 0 ? '' : '<i class="muted">без промяна</i>')) + '</li>'; }
  a = a || null; var z = a || b, why = W.by ? G.Engine.whyRows(W.by, W.d) : [];
  return '<details class="card wkr" open><summary><h2>Какво стана в седмица ' + W.w + '</h2></summary><ul class="wk-n">' + '<li>' + U.icon('vote') + '<span>Промяна на дела, оценка на щаба</span><b class="' + (W.d > 0 ? 'up' : W.d < 0 ? 'down' : '') + '">' + G.sign(W.d || 0, 1) + ' п.п.</b></li>' + it('wallet', 'Каса', G.eur(b.money), b.money - z.money, 0, 1) + it('shield-check', 'Доверие', b.trust, b.trust - z.trust, 0) + it('users', 'Единство', b.unity, b.unity - z.unity, 0) + it('network', 'Структури', b.org, b.org - z.org, 0) + '</ul>' +
    (why.length ? '<h3 style="margin-top:16px">Защо се промени делът ти: ' + G.sign(W.d, 1) + ' п.п.</h3><ul class="wk-l wk-y">' + why.map(function (x) { return '<li><b class="' + (x.v > 0 ? 'up' : 'down') + '">' + G.sign(x.v, 1) + '</b><span>' + x.n + (x.more ? ' <small class="muted">(' + G.esc(x.more) + ')</small>' : '') + '</span></li>'; }).join('') + '</ul>' : '') +
    (W.notes.length ? '<ul class="wk-l">' + W.notes.map(function (n) { return '<li class="' + n.k + '">' + U.icon(n.i) + '<span>' + n.t + '</span></li>'; }).join('') + '</ul>' : '') + '</details>';
}
function adviceHTML(S) { return '<section class="card advc" aria-labelledby="advH"><h2 id="advH">Най-важното сега</h2><ul>' + advice(S).map(function (a, i) {
  var ok = a.btn && (!a.act || G.byId(F.shown(S), a.act));
  return '<li>' + U.icon(a.icon) + '<div><b>' + a.text + '</b><span class="small muted">' + a.why + '</span></div>' + (ok ? U.btn(a.btn, 'data-adv="' + i + '" data-k="adv' + i + '" aria-label="' + G.esc(a.btn + ': ' + a.text) + '"') : '') + '</li>'; }).join('') + '</ul></section>'; }

/* ---- Избор на цел ---- */
function rowsFor(S, a, RG) {
  var me = S.parties.me, q = S.polls[0];
  return F.targets(a).map(function (t) { var g = F.gain(S, a, t, RG), r = { t: t, name: F.name(S, a.target, t), can: F.can(S, a, t), gain: g ? g.nat : null, cost: G.Actions.cost(S, a, t) };
    if (a.target === 'region') { r.seats = G.region(t).seats; r.mine = RG[t].s.me || 0; r.org = me.org[t] || 0; r.meta = (r.seats ? G.pl(r.seats, 'място', 'места') : 'без място') + ' · ' + (RG[t].src === 'est' ? '~' : '') + Math.round(r.mine) + '% · структура ' + r.org; }
    else if (a.target === 'group') { var gr = G.byId(G.GROUPS, t), n = 0, v = 0; G.REGIONS.forEach(function (x) { n += x.voters * x.mix[t]; v += x.voters; }); r.icon = gr.icon; r.seats = n / v; r.mine = q && q.grp && q.grp[t] ? q.grp[t].me : 0; r.meta = Math.round(100 * n / v) + '% от хората · гласуват ' + Math.round(100 * gr.turn) + '%' + (r.mine ? ' · ние ' + Math.round(r.mine) + '%' : ''); }
    else if (a.target === 'issue') { var is = G.byId(G.ISSUES, t), my = me.issues[t] || 0; r.icon = is.icon; r.seats = S.salience[t]; r.mine = my; r.meta = 'тежест ×' + S.salience[t].toFixed(1).replace('.', ',') + ' · ' + (Math.abs(my) < .25 ? 'неутрална позиция' : my > 0 ? is.hi : is.lo); }
    else { r.icon = S.parties[t].icon; r.color = S.parties[t].color; r.mine = F.nat(S)[t] || 0; r.seats = r.mine; r.meta = (q ? G.pct(r.mine) : '~' + Math.round(r.mine) + '%') + ' · отношения ' + G.sign(Math.round(me.rel[t] || 0)); }
    return r; });
}
function sorts(a, any) { var o = any ? [['gain', 'Ефект']] : []; return a.target === 'region' ? o.concat([['seats', 'Места'], ['mine', 'Моят дял'], ['org', 'Структура'], ['name', 'Име']]) : a.target === 'group' ? o.concat([['seats', 'Размер'], ['name', 'Име']]) : a.target === 'issue' ? [['seats', 'Тежест'], ['name', 'Име']] : [['seats', 'Дял'], ['name', 'Име']]; }
function chooser(S, u, a, t, RG) {
  if (!KIND[a.target]) return ''; var rows = rowsFor(S, a, RG), any = rows.some(function (r) { return r.gain; }), so = sorts(a, any), k = so.some(function (x) { return x[0] === u.sort; }) ? u.sort : so[0][0], mx = Math.max.apply(null, rows.map(function (r) { return r.gain || 0; })), region = a.target === 'region', nm = F.name(S, a.target, t);
  rows.sort(function (x, y) { return k === 'name' ? x.name.localeCompare(y.name, 'bg') : (y[k] || 0) - (x[k] || 0) || (y.seats || 0) - (x.seats || 0); });
  var f = find.trim().toLowerCase(), vis = f && region ? rows.filter(function (r) { return r.name.toLowerCase().indexOf(f) >= 0; }) : rows;
  var h = '<div class="tg"><div class="tg-h"><h4>' + KIND[a.target] + ': ' + G.esc(nm) + '</h4>' + (region ? '<div class="hqseg" role="group" aria-label="Изглед">' + [['list', 'Списък', 'list'], ['map', 'Карта', 'map']].map(function (v) { return '<button data-view="' + v[0] + '" data-k="v-' + v[0] + '" aria-pressed="' + (u.view === v[0]) + '">' + U.icon(v[2]) + ' ' + v[1] + '</button>'; }).join('') + '</div>' : '') + '</div>';
  if (region && u.view === 'map') { var by = {}; rows.forEach(function (r) { by[r.t] = r; });
    return h + U.mapSVG({ interactive: true, sel: t, cls: 'mini', name: 'Избери район', fill: function (id) { var r = by[id]; return F.mix('var(--accent)', mx > 0 ? 8 + 72 * Math.max(0, r.gain || 0) / mx : 12 + 3 * r.seats); }, title: function (id) { var r = by[id]; return '<b>' + r.name + '</b><br>' + r.meta + (r.gain ? '<br>' + G.sign(r.gain, 2) + ' п.п. в страната' : '') + (r.can === true ? '' : '<br>' + r.can); } }) + '<p class="small muted">' + (mx > 0 ? 'По-наситено: по-голям очакван ефект в страната.' : 'По-наситено: повече места.') + '</p></div>'; }
  return h + '<div class="tg-s">' + (region ? '<input type="text" id="hqFind" placeholder="Търси район" aria-label="Търси район" value="' + G.esc(find) + '" autocomplete="off">' : '') + '<select id="hqSort" aria-label="Подреди по">' + so.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === k ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
    '<ul class="tgl" data-keep="tg-' + a.target + '">' + vis.map(function (r) { return '<li><button data-t="' + r.t + '" data-k="t-' + r.t + '" aria-pressed="' + (String(r.t) === String(t)) + '" class="' + (r.can === true ? '' : 'no') + '">' + (r.icon ? '<span class="ti"' + (r.color ? ' style="background:' + r.color + ';color:#fff"' : '') + '>' + U.icon(r.icon) + '</span>' : '') + '<span class="tn"><b>' + G.esc(r.name) + '</b><small>' + r.meta + '</small></span>' + (any ? '<span class="tv">' + (r.gain ? '<b>' + G.sign(r.gain, 2) + '</b><i style="width:' + Math.max(4, 100 * r.gain / (mx || 1)) + '%"></i>' : '–') + '</span>' : '') + '</button></li>'; }).join('') + (vis.length ? '' : '<li class="muted small">Няма такъв район.</li>') + '</ul>' + (any ? '<p class="small muted">Числото вдясно: очаквани процентни пунктове в страната.</p>' : '') + '</div>';
}
function detail(S, u, a, RG) {
  var t = target(S, u, a, RG), c = F.can(S, a, t), used = S.used[a.id] || 0, form = G.Actions.form(S);
  return '<div class="actd" id="hqDetail"><h3>' + U.icon(a.icon) + ' ' + a.name + '</h3><p class="small muted">' + (a.desc || '') + '</p>' + (a.info ? '<p class="small"><b>' + a.info(S) + '</b></p>' : '') + (a.cat === 'dark' ? '<div class="row">' + U.btn('Как е наистина', 'data-cdx="risky"', { icon: 'book-open' }) + '</div>' : '') + chooser(S, u, a, t, RG) +
    '<div class="do"><div class="do-p">' + F.previewHTML(S, a, t, RG) + '</div><div class="do-c">' + F.costHTML(S, a, t) + (a.perWeek ? '<span class="small muted">' + used + ' от ' + a.perWeek + ' за седмицата</span>' : '') + '</div>' + (form < 1 && c === true && a.id !== 'rest' ? '<p class="mwhy small">' + U.icon('battery-medium') + ' Умора: ефектът е ' + Math.round(100 * form) + '% от обичайния.</p>' : '') + (c === true ? '' : '<p class="mwhy small" id="hqWhy">' + U.icon('lock') + ' ' + c + '</p>') +
    U.btn('Изпълни' + (t !== undefined ? ': ' + G.esc(F.name(S, a.target, t)) : ''), 'id="hqRun"' + (c === true ? '' : ' aria-describedby="hqWhy"'), { cls: 'primary', icon: 'check', disabled: c !== true }) + '</div></div>';
}
function catalog(S, u, RG) {
  var all = F.shown(S), l = acts(S, u.cat), a = cur(S, u), phone = matchMedia('(max-width: 720px)').matches, d = a ? detail(S, u, a, RG) : '', last = u.last && G.Actions.get(u.last.id), lc = last && F.can(S, last, u.last.t);
  return '<section class="card hqact"><div class="hqa-h"><h2>Действия</h2><span class="muted small" tabindex="0" data-tip="1–9 избира действие от списъка, Enter изпълнява, R повтаря последното, E приключва седмицата.">' + U.icon('keyboard') + ' Клавиши</span>' + (last ? '<button type="button" class="btn rep" id="hqRep"' + (lc === true ? '' : ' disabled') + ' title="' + (lc === true ? 'Клавиш R' : G.esc(lc)) + '">' + U.icon('refresh-cw') + '<span>Пак: ' + last.name + (u.last.t !== undefined && u.last.t !== null ? ', ' + G.esc(F.name(S, last.target, u.last.t)) : '') + '</span></button>' : '') + '</div>' +
    '<div class="tabs" role="group" aria-label="Категория" data-keep="cats">' + [['all', 'Всички']].concat(CATS).map(function (c) { var n = c[0] === 'all' ? all.length : all.filter(function (x) { return x.cat === c[0]; }).length; return n ? '<button data-cat="' + c[0] + '" data-k="c-' + c[0] + '" aria-pressed="' + (u.cat === c[0]) + '">' + c[1] + ' <small>' + n + '</small></button>' : ''; }).join('') + '</div>' +
    '<div class="hq2"><ul class="actl" data-keep="actl">' + l.map(function (x, i) { var t = target(S, u, x, RG), c = F.can(S, x, t), on = a && x.id === a.id; return '<li><button id="hqa-' + x.id + '" data-act="' + x.id + '" aria-pressed="' + on + '" class="' + (c === true ? '' : 'no') + '"><span class="hk" aria-hidden="true">' + (i < 9 ? i + 1 : '') + '</span>' + U.icon(x.icon) + '<span><b>' + x.name + '</b>' + F.costHTML(S, x, t) + '</span>' + (c === true ? '' : U.icon('lock', 'lk')) + '</button>' + (on && phone ? d : '') + '</li>'; }).join('') + '</ul>' + (phone ? '' : d || U.empty('circle-help', 'В тази категория няма действия.')) + '</div></section>';
}

/* ---- Състезанието ---- */
function race(S) {
  var q = S.polls[0], pa = pollAct(S);
  if (!q) return '<section class="card race"><h2>Проучване</h2><p class="muted">Още няма проучване. Знаеш само крепостите на съперниците.</p>' + (pa ? U.btn(pa.name, 'data-sel="' + pa.id + '"', { icon: 'chart-line' }) : hasScreen('media') ? U.btn('Към медиите', 'data-go="media"', { icon: 'chart-line' }) : '') + '</section>';
  var prev = S.polls.slice(1).filter(function (x) { return x.house === q.house; })[0] || S.polls[1], k = F.rank(q.s), seats = F.seats(S, q.s), top = Math.max(q.s[k[0]] + F.moe(q, k[0]), 12) * 1.04, me = q.s.me, moe = q.moe || 0, rank = k.indexOf('me') + 1, age = S.week - q.w;
  return '<section class="card race"><h2>Проучване</h2><p class="small muted">' + G.esc(q.name || q.house || '') + ', ' + (age > 0 ? 'отпреди ' + G.pl(age, 'седмица', 'седмици') : 'от тази седмица') + (moe ? ', грешка до ±' + moe.toFixed(1).replace('.', ',') + ' пункта' : '') + (q.n ? ', ' + G.num(q.n) + ' души' : '') + (q.note ? ' (' + G.esc(q.note) + ')' : '') + '</p>' +
    '<ul class="rl">' + k.map(function (p) { var v = q.s[p], x = S.parties[p], d = prev && prev.s[p] !== undefined ? v - prev.s[p] : null, e = F.moe(q, p), lo = Math.max(0, v - e), hi = v + e; return '<li class="' + (p === 'me' ? 'me' : '') + (v < R.THRESHOLD ? ' under' : '') + '"><span class="rn" title="' + G.esc(x.name) + '">' + G.esc(x.name) + '</span><span class="rt" aria-hidden="true"><i class="rb" style="width:' + 100 * v / top + '%;background:' + x.color + '"></i>' + (moe ? '<i class="rm" style="left:' + 100 * lo / top + '%;width:' + 100 * (hi - lo) / top + '%"></i>' : '') + '<i class="th" style="left:' + 400 / top + '%"></i></span><b class="rv">' + G.pct(v) + '</b><small class="rd ' + (d === null || Math.abs(d) < .05 ? 'muted' : d > 0 ? 'up' : 'down') + '">' + (d === null ? '' : Math.abs(d) < .05 ? '=' : G.sign(d, 1)) + '</small><span class="rs-n">' + (seats[p] ? seats[p] + ' м.' : '–') + '</span></li>'; }).join('') + '</ul>' +
    '<p class="small muted">Пунктирът е прагът от 4%. Местата важат при точно този резултат; за мнозинство трябват 121.</p><p class="small">' + (me < R.THRESHOLD ? 'Партията е <b>' + rank + '-а</b> и до прага не достигат <b>' + G.pct(R.THRESHOLD - me).replace('%', '') + ' пункта</b>.' : 'Партията е <b>' + rank + '-а</b> с около <b>' + G.pl(seats.me, 'място', 'места') + '</b>. ' + (rank > 1 ? 'До „' + G.esc(S.parties[k[rank - 2]].name) + '“ остават ' + G.pct(q.s[k[rank - 2]] - me).replace('%', '') + ' пункта.' : 'Преднината е ' + G.pct(me - q.s[k[1]]).replace('%', '') + ' пункта.')) + (moe && Math.abs(me - R.THRESHOLD) < F.moe(q, 'me') ? ' <span class="down">Прагът е в рамките на грешката.</span>' : '') + '</p></section>';
}
/* ---- Каса ---- */
function cash(S) {
  var rows = G.Engine.income(S), net = G.sum(rows.map(function (r) { return r.v; })), left = S.weeks - S.week + 1, pr = G.Res.project(S), end = pr.end, cap = R.SPEND_CAP, out = -G.sum(rows.filter(function (r) { return r.v < 0; }).map(function (r) { return r.v; }));
  return '<section class="card cash"><h2>Каса</h2><table><tbody>' + rows.filter(function (r) { return r.v; }).map(function (r) { return '<tr><td>' + r.name + '</td><td class="n ' + (r.v < 0 ? 'down' : 'up') + '">' + (r.v > 0 ? '+' : '') + G.eur(r.v) + '</td></tr>'; }).join('') + '<tr class="sum"><td>Край на седмицата</td><td class="n ' + (net < 0 ? 'down' : 'up') + '">' + (net > 0 ? '+' : '') + G.eur(net) + '</td></tr></tbody></table>' +
    '<p class="small">Без нови харчове в деня на вота ще имаш <b class="' + (end < 0 ? 'down' : '') + '">' + G.eur(end) + '</b>. ' + (end > 0 ? 'Можеш да харчиш по <b>' + G.eur(end / left) + '</b> на седмица.' : 'Касата свършва след <b>' + G.pl(Math.max(1, (pr.out || S.weeks) - S.week + 1), 'седмица', 'седмици') + '</b>.') + '</p>' + (pr.wait ? '<p class="mwhy small">' + U.icon('pause') + ' ' + (pr.wait === 1 ? 'Една реклама е спряна, ще продължи при пари.' : pr.wait + ' реклами са спрени, ще продължат при пари.') + '</p>' : '') +
    '<div class="capb"><span class="small">Законов таван</span><span class="small num">' + G.eur(S.spent) + ' от ' + G.eur(cap) + '</span></div>' + U.bar(100 * S.spent / cap, { label: 'Използван таван', color: S.spent > cap * .85 ? 'var(--down)' : 'var(--accent)' }) + (S.spent + out * left > cap ? '<p class="mwhy small">' + U.icon('triangle-alert') + ' Само постоянните разходи ще те изкарат над тавана.</p>' : '') + '</section>';
}
/* ---- Дневник ---- */
function txt(s) { return G.esc(s).replace(/&amp;(amp|lt|gt|quot|#39);/g, '&$1;'); }
function log(S, u) {
  var fl = [['all', 'Всички'], ['week', 'От седмицата'], ['up', 'Успехи'], ['down', 'Проблеми']], l = S.log.filter(function (e) { return u.log === 'all' || (u.log === 'week' ? e.c === S.cycle && e.w >= S.week : e.k === u.log); }), lw = null;
  return '<section class="card hlog">' + (U.phone() ? '<h2>Дневник</h2><div class="hqa-h">' : '<div class="hqa-h"><h2>Дневник</h2>') + '<select id="hqLog" aria-label="Филтър на дневника">' + fl.map(function (f) { return '<option value="' + f[0] + '"' + (u.log === f[0] ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('') + '</select></div>' + (l.length ? '<ul data-keep="hlog" tabindex="0" aria-label="Записи">' + l.map(function (e) { var k = e.c + '.' + e.w, h = k !== lw ? '<li class="lw">Седмица ' + e.w + (S.cycle > 1 ? ', кампания ' + e.c : '') + '</li>' : ''; lw = k; return h + '<li class="' + (e.k || '') + '">' + U.icon(e.i) + '<span>' + txt(e.t) + '</span></li>'; }).join('') + '</ul>' : '<p class="muted small">Няма записи за този филтър.</p>') + '</section>';
}

/* ---- Екран и управление ---- */
var live = null;
var ranAt = 0; /* пауза срещу двойно изпълнение при двоен клик */
function doRun(S, id, t) { var now = Date.now(), u = st(S); if (F.can(S, G.Actions.get(id), t) !== true) return U.toast(F.can(S, G.Actions.get(id), t), 'down'); if (now - ranAt < 350) return; u.last = { id: id, t: t }; U.act(id, t); ranAt = Date.now(); }
function pick(S, id, t) { var u = st(S), a = G.Actions.get(id); if (!a) return; u.act = id; if (u.cat !== 'all' && u.cat !== a.cat) u.cat = a.cat; if (t !== undefined && t !== null) u.tgt[a.target] = t; }
function focusRun() { var b = document.getElementById('hqRun'); if (b && !b.disabled) b.focus({ preventScroll: true }); else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }
U.screen({ id: 'hq', name: 'Щаб', icon: 'home', order: 10, phases: ['campaign'], render: function (root, S, arg) {
  var u = st(S); if (arg && arg.act) { pick(S, arg.act, arg.t); U.arg = null; }
  function p() { var RG = F.regions(S); F.paint(root, '<h1 class="vh">Щаб</h1>' + carryHTML(S) + weekHTML(S) + adviceHTML(S) + '<div class="hqgrid">' + catalog(S, u, RG) + '<div class="hqside">' + race(S) + (U.econ ? U.econ.card(S) : '') + cash(S) + '</div></div>' + log(S, u)); U.folds(root, [['.cash', 'hqc'], ['.ec-hq', 'hqe'], ['.hlog', 'hql']]); }
  function show() { var d = document.getElementById('hqDetail'); if (!d) return; var b = d.getBoundingClientRect(); if (b.top < 60 || b.top > innerHeight * .6) d.scrollIntoView({ block: 'start' }); }
  p(); live = { S: S, paint: p };
  U.on(root, 'click', '[data-act]', function (b) { u.act = b.dataset.act; find = ''; p(); if (U.phone()) { var d = document.getElementById('hqDetail'); if (d) d.scrollIntoView({ block: 'start' }); } });
  U.on(root, 'click', '[data-cat]', function (b) { u.cat = b.dataset.cat; find = ''; p(); });
  U.on(root, 'click', '[data-view]', function (b) { u.view = b.dataset.view; p(); });
  U.on(root, 'click', '[data-t]', function (b) { var a = cur(S, u); u.tgt[a.target] = a.target === 'region' ? +b.dataset.t : b.dataset.t; p(); focusRun(); });
  U.on(root, 'click', '.bgmap [data-rid]', function (b) { u.tgt.region = +b.dataset.rid; p(); });
  U.on(root, 'click', '[data-sel]', function (b) { pick(S, b.dataset.sel); p(); show(); });
  U.on(root, 'click', '#hqRun', function () { var a = cur(S, u); doRun(S, a.id, target(S, u, a)); });
  U.on(root, 'click', '#hqRep', function () { doRun(S, u.last.id, u.last.t); });
  U.on(root, 'click', '[data-adv]', function (b) { var a = advice(S)[+b.dataset.adv]; if (!a) return; if (a.scene) return U.openScene(); if (a.end) return U.endWeek(); if (a.screen) return U.go(a.screen, a.tab); if (a.fn) return a.fn(S); pick(S, a.act, a.t); p(); focusRun(); show(); });
  U.on(root, 'change', '#hqSort', function (e) { u.sort = e.value; p(); }); U.on(root, 'change', '#hqLog', function (e) { u.log = e.value; p(); });
  U.on(root, 'input', '#hqFind', function (e) { find = e.value; p(); var n = document.getElementById('hqFind'); if (n) n.setSelectionRange(find.length, find.length); });
  U.on(root, 'keydown', '#hqFind', function (e, ev) { if (ev.key === 'Enter') { var b = root.querySelector('.tgl [data-t]'); if (b) { ev.preventDefault(); ev.stopPropagation(); find = ''; b.click(); } } else if (ev.key === 'Escape') { find = ''; p(); } });
} });
document.addEventListener('keydown', function (e) {
  var S = U.S, el = document.activeElement; if (!S || S.phase !== 'campaign' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
  if (U.sceneOpen || document.querySelector('.modal,.scene') || (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)))) return;
  if (U.cur !== 'hq' && U.cur !== 'map') return;
  if (e.code === 'KeyE' || e.key === 'е' || e.key === 'Е') { if (!e.repeat) { e.preventDefault(); U.endWeek(); } return; }
  if (U.cur !== 'hq' || !live || live.S !== S) return; var u = st(S);
  if (e.code === 'KeyR' || e.key === 'р' || e.key === 'Р') { if (!e.repeat && u.last) doRun(S, u.last.id, u.last.t); return; }
  if (/^[1-9]$/.test(e.key) && !e.shiftKey) { var a = acts(S, u.cat)[+e.key - 1]; if (a) { e.preventDefault(); u.act = a.id; find = ''; live.paint(); focusRun(); } return; }
  if (e.key === 'Enter' && (!el || el === document.body || el.id === 'hqRun')) { e.preventDefault(); if (e.repeat) return; var c = cur(S, u); if (c) doRun(S, c.id, target(S, u, c)); }
});
})();
