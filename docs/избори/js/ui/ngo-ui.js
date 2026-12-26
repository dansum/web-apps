/* Политика към НПО: карта в „Програма“ и карта в „Управление“ */
(function () {
'use strict';
var U = G.UI, N = G.Ngo, Q = G.Government, ui = { p: null, g: null };
U.ngo = {};
function row(k, cur, pick) { return '<div class="dif ngo-lv" role="group" aria-label="Политика към НПО">' + N.LEVELS.map(function (x) { return '<button type="button" class="m-pick" id="' + k + x.l + '" data-' + k + '="' + x.l + '" aria-pressed="' + (x.l === (pick === null ? cur : pick)) + '"><b>' + x.name + (x.l === cur ? ' <em class="m-rec">сега</em>' : '') + '</b><small>' + x.txt + '</small></button>'; }).join('') + '</div>'; }
/* Двете партии, които реагират най-силно, се виждат винаги */
function sides(S, a, b) { return '<p class="small">Отношения: ' + ['narod', 'hora'].map(function (q) { var d = (a.pv[q] || 0) - (b.pv[q] || 0); return '„' + S.parties[q].name + '“ <b class="' + (d > 0 ? 'up' : 'down') + '">' + (d > 0 ? 'по-добри' : Math.abs(d) >= .9 ? 'много по-лоши' : 'по-лоши') + '</b>'; }).join(', ') + '.</p>'; }
U.ngo.prog = function (S) {
  var c = N.camp(S), p = ui.p, h = '<section class="card stack"><h3>' + U.icon('heart-handshake') + 'Работа с граждански организации (НПО)</h3><p class="small muted">Дружества, фондации и сдружения учат деца, гледат възрастни хора и следят властта. Сътрудничеството помага на администрацията, но част от хората не вярват на организации, за които никой не е гласувал. „' + S.parties.narod.name + '“ и „' + S.parties.hora.name + '“ са най-силно против.</p>' + row('np', c.lvl, p);
  if (p !== null && p !== c.lvl) h += '<div class="md-prev">' + U.hint(S, N.cost(S, p), 'state') + sides(S, N.lv(p), N.lv(c.lvl)) + (G.Engine.early(S) ? '<p class="small muted">До седмица ' + G.Engine.till(S, 3) + ' новата политика не променя общата ти подкрепа, а само кои групи те харесват.</p>' : '<p class="small warn">Тази промяна струва ' + G.sign(N.cost(S, p).trust, 1) + ' доверие.</p>') + '<div class="row">' + U.btn('Приеми', 'id="npGo"', { cls: 'primary', icon: 'check' }) + U.btn('Откажи', 'id="npNo"') + '</div></div>';
  return h + '</section>';
};
U.ngo.progOn = function (root, S) {
  U.on(root, 'click', '[data-np]', function (b) { ui.p = +b.dataset.np; U.refresh(); }); U.on(root, 'click', '#npNo', function () { ui.p = null; U.refresh(); });
  U.on(root, 'click', '#npGo', function () { if (S.queue.length) return U.toast('Първо реши чакащата ситуация.', 'down'); var l = ui.p, fx = N.set(S, l); ui.p = null; if (fx) { G.Learn.add(S, 'state', !G.Engine.early(S) ? G.Learn.DECIDE : 0); U.toast(U.outcome(S, 'Политика към НПО: ' + N.lv(l).name.toLowerCase() + '.', fx)); } G.save(S); U.refresh(); });
};
U.ngo.dash = function (S) {
  var n = N.gov(S), p = ui.g, a = N.lv(p === null ? n.l : p), inn = Q.inCab(S), pr = N.camp(S).lvl, k, L = [];
  var now = n.now || {}; for (k in now) if (Math.abs(now[k]) >= .1) { var I = Q.ind(k); L.push('<span class="chip">' + U.icon(I.icon) + I.name + ' <b class="' + ((now[k] > 0) !== !!I.low ? 'up' : 'down') + '">' + G.sign(now[k], 1) + '</b></span>'); }
  var h = '<section class="card stack"><h2>' + U.icon('heart-handshake') + 'Работа с НПО: ' + N.lv(n.l).name.toLowerCase() + '</h2><p>' + N.lv(n.l).txt + '</p>' + (L.length ? '<div class="row">' + L.join('') + '</div>' : '<p class="small muted">Засега ефектът не личи.</p>') + (pr ? '<p class="small muted">В програмата обеща: ' + N.lv(pr).name.toLowerCase() + '.' + (N.owes(S) ? ' Ако не я въведеш до края на ' + N.DUE + '-ото тримесечие, губиш ' + G.pl(N.loss(S), 'точка', 'точки') + ' доверие.' : '') + '</p>' : '');
  if (!inn) return h + '<p class="small muted">Политиката решава кабинетът, а ти не си в него.</p></section>';
  h += '<details' + (p === null ? '' : ' open') + ' id="ngD"><summary>Промени политиката</summary>' + row('ng', n.l, p);
  if (p !== null && p !== n.l) { var ok = N.can(S, p), fx = Q.gvList(S, { ind: a.ind, g: a.mood, run: Math.round((a.run - N.lv(n.l).run) * 100) / 100 }), V = Q.V(S), pv = a.pv; Object.keys(pv).forEach(function (q) { if (V.sat[q] !== undefined) fx.push({ icon: 'handshake', label: 'Доволство: ' + S.parties[q].name, val: G.sign(Math.round(pv[q] * 12), 0), tone: pv[q] > 0 ? 'up' : 'down' }); else fx.push({ icon: 'handshake', label: 'Отношения с „' + S.parties[q].name + '“', val: G.sign(Math.round(pv[q] * 14), 0), tone: pv[q] > 0 ? 'up' : 'down' }); });
    h += '<p class="small">Ефектът идва постепенно. След две години личи около половината, а почти целият в края на мандата:</p>' + U.hint(S, fx, 'state') + sides(S, a, N.lv(n.l)) + (a.l > 0 ? '<p class="small warn">Докато политиката е в сила, тези две партии по-трудно подкрепят и другите ти закони.</p>' : '') + U.btn('Въведи', 'id="ngGo"', { cls: 'primary', icon: 'check', disabled: ok !== true, why: ok === true ? '' : ok }) + '<p class="small muted">Струва 1 единица време' + (S.gov.role === 'pm' ? '' : ' и 5 точки влияние') + '. ' + (ok === true ? 'Следващата промяна може след четири тримесечия.' : ok) + '</p>'; }
  return h + '</details></section>';
};
U.ngo.dashOn = function (root, S) {
  U.on(root, 'click', '[data-ng]', function (b) { ui.g = +b.dataset.ng; U.refresh(); });
  U.on(root, 'click', '#ngGo', function () { var r = N.setGov(S, ui.g); if (r.error) return U.toast(r.error, 'down'); ui.g = null; U.toast(U.outcome(S, r.text, r.fx)); G.save(S); U.refresh(); });
};
})();
