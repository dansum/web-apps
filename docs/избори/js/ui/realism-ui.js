/* Реалистичен режим: изборен календар, референдум и население */
(function () {
'use strict';
if (!G.UI) return;
var U = G.UI, X = G.Realism, Q = G.Government, K = G.Coalition, esc = G.esc, ui = { q: '', pos: 1 };
U.real = {};
/* ---- кампания: календар ---- */
var ST = { done: ['check', 'готово'], now: ['hourglass', 'наближава'], next: ['calendar', 'предстои'], past: ['triangle-alert', 'просрочено'] };
U.screen({ id: 'calendar', name: 'Календар', icon: 'calendar', order: 28, phases: ['campaign'], show: function (S) { return X.on(S); },
  badge: function (S) { return X.on(S) ? X.calendar(S).filter(function (x) { return x.st === 'now' && x.act; }).length || '' : ''; },
  render: function (root, S) {
    var L = X.calendar(S);
    root.innerHTML = '<h1>Изборен календар</h1><p class="muted">Седмица ' + S.week + ' от ' + S.weeks + '. В реалистичния режим се грижиш и за подписите, депозита, проверката на дарителите и застъпниците.</p><ol class="rl-cal">' + L.map(function (x) {
      var a = x.act && x.act.charAt(0) !== '@' ? G.Actions.get(x.act) : null, ok = a ? G.Actions.can(S, a) : true, c = a ? G.Actions.cost(S, a) : null;
      return '<li class="card ' + x.st + '"><span class="rl-w"><small>' + (x.w > S.weeks ? 'накрая' : 'седмица') + '</small><b>' + (x.w > S.weeks ? 'вот' : x.w) + '</b></span><div class="grow"><h3>' + U.icon(x.icon) + x.t + '</h3><p>' + x.d + '</p><span class="small muted rl-st">' + U.icon(ST[x.st][0]) + ST[x.st][1] + '</span></div>' + (a ? '<div class="rl-a">' + U.btn(a.name, 'data-do="' + a.id + '" id="cl-' + a.id + '"', { cls: ok === true ? 'primary' : '', disabled: ok !== true, why: ok === true ? '' : ok }) + '<span class="small muted">' + (c.ap ? c.ap + ' време, ' : '') + (c.energy ? c.energy + ' енергия, ' : '') + G.eur(c.money) + '</span></div>' : x.act ? '<div class="rl-a">' + U.btn('Към партията', 'data-to="party" id="cl-party"') + '</div>' : '') + '</li>'; }).join('') + '</ol>' +
      U.power.fact('За изборите на 19 април 2026 г. ЦИК искаше подписите на поне 2500 избиратели и депозит от 1278,23 €. В играта сроковете са приблизителни, защото времето върви по седмици.');
    U.on(root, 'click', '[data-do]', function (b) { U.act(b.dataset.do); U.refresh(); }); U.on(root, 'click', '[data-to]', function (b) { U.go(b.dataset.to); });
  } });
U.advice = U.advice || [];
U.advice.push(function (S) {
  if (!X.on(S)) return; var d = X.cal(S), o = [], left = X.regDue(S) - S.week;
  if (!d.reg) { var full = d.sig >= 3250; o.push({ p: left <= 1 ? 95 : left <= 4 ? 78 : 50, icon: full ? 'landmark' : 'scroll-text', text: full ? 'Подписите стигат. Регистрирай партията' : 'Подписка: ' + X.num(d.sig) + ' от 2500 подписа', why: (left > 0 ? 'До края на регистрацията: ' + G.pl(left + 1, 'седмица', 'седмици') + '. ' : 'Това е последната седмица за регистрация. ') + (full ? '' : 'Събери поне 3200, защото част от подписите отпадат.'), act: full ? 'register' : 'sign', btn: full ? 'Регистрирай' : 'Събирай' }); }
  var nx = [X.audit1(S), S.weeks - 2].filter(function (w) { return w > S.week; })[0]; if (nx && nx - S.week <= 3 && d.dirty - (d.seen || 0) > 15000) o.push({ p: 68, icon: 'shield-check', text: 'Непроверени дарения: ' + G.eur(d.dirty - (d.seen || 0)), why: 'Наближава проверка. Ако върнеш съмнителните дарения сега, губиш малко пари, но намаляваш риска от скандал.', act: 'vet', btn: 'Провери' });
  return o;
});
/* ---- управление ---- */
U.real.dash = function (S) {
  if (!X.on(S)) return ''; var t = X.gov(S), h = '';
  if (t.read.length || t.kc.length) h += '<section class="card"><h2>' + U.icon('gavel') + 'Закони, които чакат решение</h2><ul class="pw-prom">' + t.read.map(function (x) { return '<li>' + U.icon('hourglass') + '<div class="grow"><b>' + Q.law(x.id).name + '</b><span class="small muted">Второ четене в началото на следващото тримесечие</span></div></li>'; }).concat(t.kc.map(function (x) { return '<li>' + U.icon('scale') + '<div class="grow"><b>' + Q.law(x.id).name + '</b><span class="small muted">Конституционният съд решава след ' + G.pl(Math.max(1, x.q - Q.V(S).q), 'тримесечие', 'тримесечия') + '</span></div></li>'; })).join('') + '</ul></section>';
  return h;
};
U.screen({ id: 'govref', name: 'Референдум', icon: 'vote', order: 14, phases: ['government'], show: function (S) { return X.on(S); }, badge: function (S) { var f = S.gov && Q.V(S) && Q.V(S).stage && X.on(S) && X.gov(S).ref; return f ? '1' : ''; },
  render: function (root, S) {
    root.classList.add('pw'); if (!S.gov || !Q.V(S) || Q.V(S).stage !== 'play') { root.innerHTML = '<h1>Референдум</h1>' + U.empty('vote', 'Референдум може да започне само докато кабинетът работи.'); return; }
    var V = Q.V(S), f = X.gov(S).ref, h = '<div class="pw-head"><h1>Национален референдум</h1><p class="muted">Време: ' + V.ap + ' от ' + V.apMax + '. Каса: ' + G.eur(S.money) + '.</p></div>', can = X.refCan(S);
    function group(l) { var y = X.refYes(S, l, f); return '<h3>Колко хора от всяка група биха казали „да“</h3><ul class="pw-appr">' + G.GROUPS.map(function (g) { return '<li>' + U.icon(g.icon) + '<span class="nm">' + g.name + '</span>' + U.bar(y.by[g.id], { label: g.name }) + '<b>' + Math.round(y.by[g.id]) + '%</b></li>'; }).join('') + '</ul>'; }
    function side(cur) { return '<div class="m-seg" role="group" aria-label="Твоята позиция">' + [[1, 'За „да“'], [-1, 'За „не“'], [0, 'Без позиция']].map(function (x) { return '<button type="button" id="rp' + x[0] + '" data-pos="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
    if (f) {
      var l = Q.law(f.id), sg = f.st === 'sign', y = X.refYes(S, l, f), tr = X.refTurn(S, f), last = X.lastTurn(S);
      h += '<section class="card stack"><h2>' + U.icon('vote') + 'Приемате ли: „' + l.name + '“?</h2><p>' + l.txt + '</p>' + (sg ? '<ul class="pw-kpi"><li><span class="small muted">Събрани подписи</span><b>' + X.num(f.sig) + '</b>' + U.bar(Math.min(100, f.sig / 4400), { label: 'Подписи' }) + '<span class="small muted">При 200 000 парламентът обсъжда предложението. При 400 000 е длъжен да насрочи референдум.</span></li></ul><p class="small muted">' + (f.q > V.q ? 'Имаш това и следващото тримесечие.' : 'Подписката свършва с това тримесечие.') + ' Между 8 и 18 на сто от подписите отпадат при проверка.</p>'
        : '<ul class="pw-kpi"><li><span class="small muted">Очаквано „да“</span><b>' + Math.round(y.all - 4) + '–' + Math.round(y.all + 4) + '%</b>' + U.bar(y.all, { label: 'Да' }) + '<span class="small muted">нужни са над 50%</span></li><li><span class="small muted">Очаквана активност</span><b>' + Math.round(tr - 3) + '–' + Math.round(tr + 3) + '%</b>' + U.bar(tr, { label: 'Активност' }) + '<span class="small muted">за задължителен резултат: поне ' + G.pct(last) + '</span></li></ul><p class="small muted">Гласуването е ' + (f.q > V.q ? 'след ' + G.pl(f.q - V.q, 'тримесечие', 'тримесечия') + ', в един ден с други избори.' : 'в края на това тримесечие.') + ' Другата страна също води кампания и може да призове хората да не гласуват.</p>') +
        '<div><h3>Твоята позиция</h3>' + side(f.pos) + '</div><ul class="pw-acts">' + Object.keys(X.REFACT).filter(function (k) { return X.REFACT[k].st === f.st; }).map(function (k) { var a = X.REFACT[k], ok = X.refActOk(S, k); return '<li><button type="button" id="rf-' + k + '" data-ra="' + k + '"' + (ok === true ? '' : ' aria-disabled="true"') + '>' + U.icon(a.icon) + '<span><b>' + a.name + '</b><span class="small">' + a.n + (ok === true ? '' : ' <em>' + ok + '</em>') + '</span></span><span class="cost small">време ' + a.ap + ', ' + G.eur(a.money) + '</span></button></li>'; }).join('') +
        (!sg && !f.w && X.nextOther(S) ? '<li><button type="button" id="rf-with" data-with>' + U.icon('calendar') + '<span><b>Местиш го в един ден с ' + X.nextOther(S).n + '</b><span class="small">Активността е по-висока, но изборите са след ' + G.pl(X.nextOther(S).q - V.q, 'тримесечие', 'тримесечия') + '.</span></span></button></li>' : '') + '</ul>' + group(l) + '</section>';
    } else {
      var L = X.refQs(S), q = G.byId(L, ui.q); h += '<section class="card stack"><h2>За какво да питаме хората</h2>' + (can !== true ? '<p class="warn">' + can + '</p>' : '') + '<label for="rfQ">Въпрос</label><select id="rfQ"><option value="">Избери закон</option>' + L.map(function (l) { return '<option value="' + l.id + '"' + (q === l ? ' selected' : '') + '>' + l.name + '</option>'; }).join('') + '</select>';
      if (q) { var sc = X.refCan(S, 'sign'), ns = sc === true ? '' : sc, hv = X.refHouse(S, q, .45, 1), no = can !== true ? can : V.ap < 1 ? 'Нямаш повече време това тримесечие.' : ''; h += '<p>' + q.txt + '</p><div><h3>Твоята позиция</h3>' + side(ui.pos) + '</div>' + group(q) + '<div class="row">' + U.btn('Предложи на парламента', 'id="rfH"', { icon: 'landmark', cls: 'primary', disabled: !!no, why: no }) + U.btn('Започни подписка', 'id="rfS"', { icon: 'scroll-text', disabled: !!(no || ns), why: no || ns }) + '</div><p class="small muted">Парламентът: очаквани гласове „за“ ' + K.oddsText(hv.odds) + ', шанс ' + Q.pc(hv.odds.p) + '. И двете възможности струват 1 единица време. Подписката трае две тримесечия и всяко събиране на подписи иска още време и пари.</p>'; }
      h += '</section>';
    }
    h += U.power.fact('С национален референдум не може да се решават бюджетът и размерът на данъците, затова ги няма в списъка. При 200 000 подписа парламентът обсъжда предложението, а при 400 000 е длъжен да насрочи референдум. Резултатът е задължителен, ако гласуват поне толкова хора, колкото на последните парламентарни избори, и повече от половината кажат „да“. През 2025 г. в парламента беше предложено нужните подписи да са по-малко.');
    root.innerHTML = h; U.on(root, 'change', '#rfQ', function (e) { ui.q = e.value; U.refresh(); }); U.on(root, 'click', '[data-pos]', function (b) { if (f) f.pos = +b.dataset.pos; else ui.pos = +b.dataset.pos; G.save(S); U.refresh(); });
    U.on(root, 'click', '[data-ra]', function (b) { var r = X.refAct(S, b.dataset.ra); U.toast(r.error || r.text, r.error ? 'down' : 'up'); G.save(S); U.refresh(); }); U.on(root, 'click', '[data-with]', function () { X.refWith(S); G.save(S); U.refresh(); });
    U.on(root, 'click', '#rfS', function () { var r = X.refStart(S, ui.q, 'sign', ui.pos); if (r.error) U.toast(r.error, 'down'); G.save(S); U.refresh(); });
    U.on(root, 'click', '#rfH', function () { var r = X.refStart(S, ui.q, 'house', ui.pos); if (r.error) return U.toast(r.error, 'down'); G.save(S); U.modal({ title: r.vote.title, icon: 'vote', body: '<p class="pw-res ' + (r.vote.pass ? 'up' : 'down') + '"><b>' + (r.vote.pass ? 'Парламентът насрочи референдум.' : 'Парламентът отказа.') + '</b></p>' + U.power.ballot(S, r.vote, { anim: true }), actions: [{ label: 'Продължи', cls: 'primary' }], onClose: function () { U.refresh(); } }); });
  } });
})();
