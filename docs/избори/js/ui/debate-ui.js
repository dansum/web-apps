/* Дебатът на екрана. Само показва: правилата и сметките са в js/mod/debate.js. */
(function () {
'use strict';
if (!G.UI) return;
var U = G.UI, D = G.Debate, T = D.TYPES, esc = G.esc;
function snd(n) { if (G.sound) G.sound(n); }
function group(id) { return G.byId(G.GROUPS, id); }
function issue(id) { return G.byId(G.ISSUES, id); }
function stance(S, pid, is) { var v = S.parties[pid].issues[is], i = issue(is); return Math.abs(v) < .5 ? 'по средата' : (Math.abs(v) >= 1.5 ? 'твърдо за: ' : 'за: ') + (v < 0 ? i.lo : i.hi); }
function i1(v) { v = Math.round(v); return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); }
function tone(v) { return v > .5 ? 'up' : v < -.5 ? 'down' : ''; }

/* ---- Фигури: плосък плакатен портрет в цвета на партията ---- */
var LOOK = {
  me:    { hair: 'M36 40C33 18 49 10 62 11c17 1 25 13 22 30-3-8-9-13-16-14-12-1-24 1-32 13z', brow: 0, extra: '<path class="f-s" d="M50 82l10 9 10-9"/>' },
  red:   { hair: 'M36 42c-3-20 7-31 24-31s28 10 24 31c-2-8-3-13-7-17-9 3-21 3-33-2-5 5-6 11-8 19z', brow: 1, jaw: 1, extra: '<path class="f-h" d="M56 86h8l3 26-7 7-7-7z"/>' },
  hora:  { hair: 'M60 2c7 0 11 4 11 9 10 4 16 14 14 32-3-10-9-17-25-18-16 1-22 8-25 18-2-18 4-28 14-32 0-5 4-9 11-9z', brow: -1, glass: 1, extra: '<g class="f-l"><circle cx="50" cy="87" r="2.6"/><circle cx="55" cy="90" r="2.6"/><circle cx="60" cy="91" r="2.6"/><circle cx="65" cy="90" r="2.6"/><circle cx="70" cy="87" r="2.6"/></g>' },
  nova:  { hair: 'M35 42l-3-16 8 3 1-13 9 7 5-13 8 11 10-9 1 12 11-3-4 9 5 4-5 10c-3-9-9-14-19-14-12 0-21 4-26 12z', brow: 2, extra: '<path class="f-b2" d="M95 112V72l-3-10 5-2 3-15c1-4 6-3 6 1l-1 14 6 3-2 14 1 35z"/><path class="f-f" d="M92 62l5-2 3-15c1-4 6-3 6 1l-1 14 6 3-2 11H95z"/>' },
  prog:  { hair: 'M34 62C28 24 42 10 60 10s32 14 26 52l-9 2c4-14 3-26-1-33-12 0-22-3-28-9-4 10-9 20-5 42z', brow: 0, glass: 2, extra: '<path class="f-h" d="M20 104l24-6 5 22-24 6z"/><path class="f-l" d="M23 107l18-5 4 15-18 5z"/>' },
  narod: { hair: 'M36 38c-1-17 9-26 24-26s26 9 24 26c-4-7-8-10-13-11-8-2-15-2-22 0-6 1-10 4-13 11z', brow: 2, jaw: 1, extra: '<path class="f-h" d="M47 59c4-4 9-4 13-1 4-3 9-3 13 1-3 5-9 5-13 2-4 3-10 3-13-2z"/>', nomouth: 1 },
  reg:   { hair: 'M34 48c-3-6-2-13 2-17l4 4-1 14zM86 48c3-6 2-13-2-17l-4 4 1 14z', brow: -1, wide: 1, extra: '<path class="f-h" d="M83 40h7a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3h-5z"/><path class="f-b2" d="M78 112l5-42 13 1 8 41z"/>' },
  eco:   { hair: 'M33 80C24 40 36 10 60 10s37 30 27 70l-10-3c5-16 6-31 1-42-10-1-20-5-27-12-3 9-8 13-9 21-1 12 0 22 3 33z', brow: 0, extra: '<path class="f-l" d="M40 60c-6 3-7 9-3 13 5-2 6-8 3-13z"/>' }
};
function figure(S, pid, calm, talk) {
  var p = S.parties[pid], k = LOOK[pid] || LOOK.me, hot = calm < 25 ? 2 : calm < 50 ? 1 : 0, b = (k.brow || 0) + hot, w = k.wide ? 6 : 0;
  var brow = '<path class="f-s" d="M45 ' + (38 + Math.min(b, 0)) + 'l11 ' + (b * 1.4) + 'M75 ' + (38 + Math.min(b, 0)) + 'l-11 ' + (b * 1.4) + '"/>';
  var mouth = k.nomouth && !talk && hot < 2 ? '' : talk || hot > 1 ? '<ellipse class="f-h" cx="60" cy="' + (k.nomouth ? 65 : 62) + '" rx="' + (hot > 1 ? 7 : 5) + '" ry="' + (hot > 1 ? 5 : 3.5) + '"/>' : '<path class="f-s" d="M53 61q7 ' + (hot ? -1 : 4) + ' 14 0"/>';
  var glass = k.glass ? '<g class="f-s">' + (k.glass > 1 ? '<rect x="42" y="41" width="15" height="10" rx="2"/><rect x="63" y="41" width="15" height="10" rx="2"/>' : '<circle cx="50" cy="46" r="8"/><circle cx="70" cy="46" r="8"/>') + '<path d="M57 45h6"/></g>' : '';
  return '<svg class="db-fig' + (talk ? ' talk' : '') + '" style="--c:' + p.color + '" viewBox="0 0 120 128" aria-hidden="true"><path class="f-b" d="M' + (14 - w) + ' 128c0-28 14-42 34-46h24c20 4 34 18 34 46z"/><path class="f-f2" d="M50 66h20v14c0 6-4 10-10 10s-10-4-10-10z"/>' +
    '<path class="f-f" d="' + (k.jaw ? 'M37 36c0-15 9-23 23-23s23 8 23 23v18c0 11-9 19-23 19s-23-8-23-19z' : 'M37 38c0-16 9-25 23-25s23 9 23 25c0 21-10 35-23 35S37 59 37 38z') + '"/><g class="f-h"><circle cx="50" cy="46" r="2.4"/><circle cx="70" cy="46" r="2.4"/></g>' + brow + glass + mouth + '<path class="f-h" d="' + k.hair + '"/>' + (k.extra || '') +
    (hot > 1 ? '<path class="f-w" d="M88 26c4 6 4 10 0 11-4-1-4-5 0-11z"/>' : '') + '</svg>';
}
function calmBar(v, name) { return '<span class="db-calm' + (v < 26 ? ' low' : '') + '" role="img" aria-label="Самообладание ' + name + ': ' + v + ' от 100">' + U.icon('waves') + '<span class="bar"><i style="width:' + v + '%"></i></span><b>' + v + '</b></span>'; }
/* Малка графика на настроението: над линията залата е с теб */
function spark(d, g, w, h) {
  var a = d.path.map(function (p) { return p[g]; }), n = D.ROUNDS * D.PER, y = function (v) { return Math.round((h / 2 - G.clamp(v, -28, 28) / 28 * (h / 2 - 3)) * 10) / 10; }, pts = a.map(function (v, i) { return Math.round((3 + i * (w - 6) / n) * 10) / 10 + ',' + y(v); }), l = a[a.length - 1], last = pts[pts.length - 1].split(',');
  return '<svg class="db-spark ' + tone(l) + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><path class="z" d="M3 ' + h / 2 + 'H' + (w - 3) + '"/><polyline points="' + pts.join(' ') + '"/><circle cx="' + last[0] + '" cy="' + last[1] + '" r="2.6"/></svg>';
}
function moodRow(d, g, delta) {
  var m = d.mood[g], p = G.clamp(Math.abs(m) / 40 * 50, 0, 50), q = group(g);
  return '<li class="db-g" tabindex="0" data-tip="' + taste(g) + '">' + U.icon(q.icon) + '<span class="nm">' + q.name + '</span>' + spark(d, g, 84, 26) + '<span class="mb" role="img" aria-label="' + q.name + ': настроение ' + i1(m) + '"><i class="' + tone(m) + '" style="' + (m < 0 ? 'right:50%' : 'left:50%') + ';width:' + p + '%"></i></span><b class="' + tone(m) + '">' + i1(m) + '</b>' + (delta === undefined ? '' : '<em class="' + tone(delta) + '">' + i1(delta) + '</em>') + '</li>';
}
function taste(g) { var t = D.TASTE[g], k = Object.keys(t).filter(function (x) { return x !== 'talk'; }).sort(function (a, b) { return t[b] - t[a]; }), n = function (x) { return T[x].name.toLowerCase(); }; return group(g).name + '. Харесват: ' + k.slice(0, 3).map(n).join(', ') + '. Не обичат: ' + k.slice(-2).map(n).join(', ') + '.'; }

/* ---- Правила ---- */
D.THREE = ['Във всяка размяна избираш карта според три неща: какво иска въпросът, какво готви опонентът и кой седи в залата.', 'Всяка карта бие едни ходове и губи от други, а ако я повтаряш, става по-слаба.', 'Почти всяка карта харчи самообладание; под 26 се появява риск от гаф, затова пази „Спокойствие“ за трудните моменти.'];
function rules(S, d) {
  var box = document.querySelector('.scene-box'); if (box) box.focus({ preventScroll: true }); /* след затваряне Enter да продължава играта, а не да отваря пак правилата */
  U.modal({ title: 'Правила на дебата', icon: 'book-open', cls: 'wide db-rules', body: '<ul class="stack">' + D.THREE.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><h3>Кое какво бие</h3><div class="tbl"><table><thead><tr><th>Карта</th><th>Бие</th><th>Губи от</th><th class="n">Цена</th></tr></thead><tbody>' +
    Object.keys(T).map(function (k) { var x = T[k], by = Object.keys(T).filter(function (q) { return T[q].beats.indexOf(k) >= 0; }), nm = function (q) { return T[q].name; }; return '<tr><td><b>' + U.icon(x.icon) + ' ' + x.name + '</b><br><span class="small muted">' + D.FAMS[x.fam].name + '. ' + x.extra + '</span></td><td data-l="Бие: ">' + (x.beats.map(nm).join(', ') || 'нищо') + '</td><td data-l="Губи от: ">' + by.map(nm).join(', ') + '</td><td class="n" data-l="Самообладание: ">' + (x.cost < 0 ? '+' + -x.cost : '−' + x.cost) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
    '<h3>Кога позицията ти е важна</h3><p>Картите за съдържание са силни, когато позицията ти в програмата допада на групата. Картите за натиск са силни, когато позицията на опонента не ѝ допада. Стилът не зависи от позициите. Ясна позиция по обявена тема ти дава и допълнителна карта.</p><h3>Комбинации (+30%)</h3><ul class="chips">' + D.COMBOS.map(function (q) { return '<li class="chip">' + T[q.a].name + U.icon('arrow-right') + T[q.b].name + '</li>'; }).join('') + '</ul>' +
    '<h3>Краят</h3><p>Група с настроение над +6 е спечелена, под −6 е загубена. Рядко се печелят всички. Резултатът променя дела ти с около един процентен пункт, а финалният дебат – с малко повече.</p><h3>Клавиши</h3><p>1–6 избират карта, повторно натискане или Enter я играе. 0 сменя ръката. Стрелките наляво и надясно сменят опонента, когато са трима.</p>', actions: [{ label: 'Ясно', cls: 'primary' }] });
}

/* ---- Покана ---- */
G.scenes.debateInvite.render = function (root, S, it, done) {
  var p = D.store(S).plan[it.slot], K = D.KINDS[p.kind], pick = p.opts.length > 1 ? -1 : 0;
  function draw() {
    var aud = pick >= 0 ? p.opts[pick].aud : null;
    root.innerHTML = '<div class="db-inv"><p class="muted small">' + U.icon('calendar') + ' Следващата седмица, седмица ' + p.w + ' от ' + S.weeks + '</p><h2>Покана: ' + K.name.toLowerCase() + '</h2><p>' + K.about + (p.kind === 'duel' ? ' От опонента зависи и каква публика ще има в залата.' : '') + '</p>' +
      '<div class="db-opts n' + p.opts.length + '">' + p.opts.map(function (o, i) {
        var one = o.opps.length === 1, id = o.opps[0], mt = D.match(S, 'me', o.aud, p.issues), ot = Math.round(G.sum(o.opps.map(function (q) { return D.match(S, q, o.aud, p.issues); })) / o.opps.length);
        var body = '<span class="db-figs">' + o.opps.map(function (q) { return figure(S, q, 80); }).join('') + '</span><strong>' + o.opps.map(function (q) { return esc(S.parties[q].leader); }).join(', ') + '</strong><span class="small muted">' + o.opps.map(function (q) { var x = S.polls[0] && S.polls[0].s[q]; return esc(S.parties[q].name) + (x !== undefined ? ', ' + G.pct(x) : ''); }).join('; ') + '</span><span class="small">' + o.opps.map(function (q) { return (one ? '' : esc(S.parties[q].leader) + ': ') + (D.LEAD[q] || { about: '' }).about; }).join('<br>') + '</span>' +
          '<span class="small">В залата: ' + o.aud.map(function (g) { return group(g).name.toLowerCase(); }).join(', ') + '</span><span class="db-mt small"><span>Залата харесва твоите позиции</span><b>' + mt + ' от 100</b><span>Техните позиции</span><b>' + ot + ' от 100</b></span>' + (one && D.intel(S, id) ? '<span class="small up">' + U.icon('folder') + ' Имаш досие, ниво ' + Math.round(D.intel(S, id)) + '</span>' : '');
        return p.opts.length > 1 ? '<button type="button" class="db-opt" data-pick="' + i + '" aria-pressed="' + (i === pick) + '">' + body + '</button>' : '<div class="db-opt">' + body + '</div>'; }).join('') + '</div>' +
      '<h3>Обявени теми</h3><div class="tbl"><table class="db-top"><thead><tr><th>Тема</th><th>Твоята позиция</th><th class="n">Допада</th></tr></thead><tbody>' + p.issues.map(function (i) { var v = aud ? D.match(S, 'me', aud, [i]) : null, clear = Math.abs(S.parties.me.issues[i]) >= .75; return '<tr><td>' + U.icon(issue(i).icon) + ' ' + issue(i).name + '</td><td class="small">' + stance(S, 'me', i) + (clear ? ' <span class="up">+1 карта</span>' : '') + '</td><td class="n ' + (v === null ? '' : tone(v - 50)) + '">' + (v === null ? '–' : v) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="small muted">След като приемеш, в щаба се появяват „Подготовка за дебат“ и „Тренировъчен дебат“. Имаш една седмица.</p>' +
      '<div class="db-dec stick"><div><span class="small muted">Ако откажеш:</span>' + U.hint(S, D.declineFx(S, p.kind), 'media') + '</div><div class="row">' + U.btn('Отказваме', 'data-no', { cls: 'ghost' }) + U.btn(pick < 0 ? 'Избери опонент' : 'Приемаме', 'data-yes', { cls: 'primary big', icon: 'mic', disabled: pick < 0 }) + '</div></div></div>';
  }
  U.on(root, 'click', '[data-pick]', function (b) { pick = +b.dataset.pick; draw(); var n = root.querySelector('[data-pick="' + pick + '"]'); if (n) n.focus({ preventScroll: true }); });
  U.on(root, 'click', '[data-yes]', function () { D.accept(S, it.slot, pick); snd('act'); done(); });
  U.on(root, 'click', '[data-no]', function () { U.confirm('Отказ от дебат', 'Празният стол ще бъде в кадър цяла вечер. Сигурно ли е?', 'Отказваме', function () { D.decline(S, it.slot); done(); }, 'danger'); });
  draw();
};

/* ---- Студио ---- */
G.scenes.debate.render = function (root, S, it, done) {
  var d = it.d || (it.d = D.create(S, it)), sel = null, first = !D.store(S).seen; it.ui = it.ui || 'intro'; if (d.over && it.ui === 'play') it.ui = 'reveal'; if (d.res) it.ui = 'end';
  function save() { if (G.save) G.save(S); }
  function head() { var r = it.ui === 'reveal' ? d.log[d.log.length - 1].r : d.r, x = it.ui === 'reveal' ? d.log[d.log.length - 1].x : Math.min(d.x, 1);
    return '<header class="db-h"><h2>' + D.KINDS[d.kind].name + '</h2><span class="db-dots" role="img" aria-label="Рунд ' + (r + 1) + ' от 5, размяна ' + (x + 1) + ' от 2">' + d.issues.map(function (q, i) { return '<i class="' + (i < r ? 'done' : i === r ? 'now' : '') + '">' + U.icon(issue(q).icon) + '</i>'; }).join('') + '</span>' + '<button class="icon-btn" data-rules aria-label="Правила" data-tip="Правила">' + U.icon('circle-help') + '</button></header>'; }
  function question(r, x) { var is = issue(d.issues[r]), a = D.ASKS[d.asks[r]]; return '<div class="db-q"><p class="db-qt"><span><b>' + is.name + '</b>, рунд ' + (r + 1) + ' от 5, ' + (x ? 'реплика' : 'отговор') + '</span><span class="chip up">' + U.icon(a.icon) + '<span>' + a.name + '</span><b>' + a.fav.map(function (t) { return T[t].name; }).join(', ') + ' +25%</b></span></p><p class="db-qq">„' + G.DebateLines.q[is.id][d.asks[r]] + '“</p></div>'; }
  function intent(pid) { var v = D.view(S, d, pid); if (!v) return ''; return '<span class="db-int ' + v.fam + '">' + U.icon(v.known ? T[v.t].icon : D.FAMS[v.fam].icon) + '<span><b>' + (v.known ? T[v.t].name : D.FAMS[v.fam].does) + '</b>' + (v.known ? '<small>ясно намерение</small>' : '<small>' + v.odds.slice(0, d.opps.length > 1 ? 1 : 2).map(function (o) { return Math.round(o.p * 100) + '% ' + T[o.t].name.toLowerCase(); }).join(', ') + '</small>') + '</span></span>'; }
  function pod(pid, e) {
    var p = S.parties[pid], me = pid === 'me', calm = me ? d.calm : d.oc[pid], talk = !!e && (me || e.opp === pid), many = d.opps.length > 1, tag = !me && many && !e ? 'button' : 'div';
    return '<' + tag + ' class="db-pod' + (me ? ' me' : '') + (!me && many && d.target === pid ? ' on' : '') + '"' + (tag === 'button' ? ' type="button" data-opp="' + pid + '" aria-pressed="' + (d.target === pid) + '"' : '') + ' style="--c:' + p.color + '">' + figure(S, pid, calm, talk) + '<span class="desk">' + U.icon(p.icon) + '</span><span class="who"><strong>' + esc(p.leader) + '</strong>' + calmBar(calm, me ? 'твоето' : 'на ' + esc(p.leader)) + (e ? (e && me ? change(e.dc) : e.opp === pid ? change(e.oc) : '') : me ? '' : intent(pid)) + '</span></' + tag + '>';
  }
  function change(v) { return '<small class="' + tone(v) + '">самообладание ' + i1(v) + '</small>'; }
  function stage(e) { return '<div class="db-stage n' + d.opps.length + '">' + pod('me', e) + '<div class="db-opps">' + d.opps.map(function (p) { return pod(p, e); }).join('') + '</div></div>'; }
  function aud(e) { return '<ul class="db-aud" aria-label="Настроение в залата">' + d.aud.map(function (g) { return moodRow(d, g, e ? e.g[g] : undefined); }).join('') + '</ul>'; }
  function pos() { var is = d.issues[d.r], o = d.target; return '<p class="db-pos small"><span><b>Ти</b> ' + stance(S, 'me', is) + ' <em class="' + tone(D.match(S, 'me', d.aud, [is]) - 50) + '">допада ' + D.match(S, 'me', d.aud, [is]) + '</em></span><span><b>' + esc(S.parties[o].leader) + '</b> ' + stance(S, o, is) + ' <em>допада ' + D.match(S, o, d.aud, [is]) + '</em></span></p>'; }
  function cards() {
    var ok = {}; D.legal(S, d).forEach(function (l) { ok[l.card] = 1; });
    return '<div class="db-hand" role="group" aria-label="Карти в ръка">' + d.hand.map(function (h, i) {
      var x = T[h.t], f = D.face(S, d, h, d.target), v = D.view(S, d, d.target), rel = v.known ? D.rel(h.t, v.t) : null, c = D.cost(S, d, h), tags = [];
      if (rel === 1) tags.push('<i class="up">бие</i>'); if (rel === -1) tags.push('<i class="down">губи</i>'); if (h.t === 'counter' && v.fam !== 'press') tags.push('<i class="down">няма натиск</i>'); if (f.m.combo > 1) tags.push('<i class="up">комбинация</i>'); if (f.m.ask > 1) tags.push('<i class="up">по въпроса</i>'); if (f.m.repeat < .85) tags.push('<i class="down">−' + Math.round(100 - 100 * f.m.repeat) + '%</i>');
      if (h.issue) tags.push('<i class="' + (f.m.on ? 'up' : '') + '">' + issue(h.issue).name.toLowerCase() + '</i>'); if (h.lvl > 1) tags.push('<i>силна</i>');
      return '<button type="button" class="db-card ' + x.fam + '" data-card="' + h.id + '" aria-pressed="' + (sel === h.id) + '"' + (ok[h.id] ? '' : ' disabled') + '><span class="t"><kbd>' + (i + 1) + '</kbd>' + U.icon(x.icon) + '<b>' + x.name + '</b><span class="c' + (c < 0 ? ' up' : '') + '" aria-label="самообладание ' + i1(-c) + '">' + U.icon('waves') + i1(-c) + '</span></span><span class="e">' + d.aud.map(function (g) { return '<span class="' + tone(f.g[g]) + '" aria-label="' + group(g).name + ' ' + i1(f.g[g]) + '">' + U.icon(group(g).icon) + i1(f.g[g]) + '</span>'; }).join('') + '</span><span class="g">' + tags.slice(0, 3).join('') + '</span></button>'; }).join('') + '</div>';
  }
  function detail() {
    var stuck = !D.legal(S, d).some(function (l) { return l.card; }); if (stuck) return '<p class="db-det">Нямаш сили за нито една карта. Остава да кажеш нещо общо.</p>';
    if (sel === null) return '<p class="db-det muted small">Избери карта. Числата показват силата ѝ пред всяка група, преди отговора отсреща.</p>';
    var h = G.byId(d.hand, sel), x = T[h.t], p = D.preview(S, d, sel, d.target), m = p.m; return '<p class="db-det small"><b>' + x.name + '</b> бие: ' + (x.beats.map(function (b) { return T[b].name.toLowerCase(); }).join(', ') || 'нищо') + '. Според намерението отсреща: ' + (p.win + p.lose < .005 ? '<b>наравно</b>' : '<b class="up">бие ' + Math.round(p.win * 100) + '%</b>, <b class="down">губи ' + Math.round(p.lose * 100) + '%</b>') + '.' + (p.risk > .02 ? ' <b class="down">Риск от гаф ' + Math.round(p.risk * 100) + '%.</b>' : '') + (m.name ? ' Комбинация „' + m.name + '“.' : '') + ' <span class="x">' + x.extra + '</span></p>';
  }
  function reveal(e) {
    var o = S.parties[e.opp];
    return '<div class="db-rev" aria-live="polite"><div class="db-say me" style="--c:' + S.parties.me.color + '"><small>' + U.icon(T[e.my].icon) + T[e.my].name + (e.gaffe ? ' <b class="down">гаф</b>' : '') + '</small><p>' + e.line + '</p></div><div class="db-say" style="--c:' + o.color + '"><small>' + U.icon(T[e.their].icon) + esc(o.leader) + ': ' + T[e.their].name.toLowerCase() + '</small><p>' + e.reply + '</p></div>' +
      '<div class="db-why"><p class="db-sum"><b class="' + tone(e.sum) + '">' + G.sign(e.sum, 1) + '</b> ' + e.room + '</p><ul class="chips">' + e.notes.map(function (n) { return '<li class="chip ' + n.k + '">' + U.icon(n.k === 'up' ? 'trending-up' : 'trending-down') + '<span>' + n.t + '</span></li>'; }).join('') + '</ul></div></div>';
  }
  function draw(focus) {
    var h, e = d.log[d.log.length - 1];
    if (it.ui === 'end') h = ending(S, d, D.finish(S, d));
    else if (it.ui === 'intro') h = head() + '<p class="db-qq">„' + G.DebateLines.mod.open[0] + '“</p>' + stage(null).replace(/<span class="db-int[\s\S]*?<\/small><\/span><\/span>/g, '') + '<div class="card db-how"><h3>' + U.icon('book-open') + (first ? 'Първи дебат: как се играе' : 'Преди началото') + '</h3>' + (first ? '<p>' + D.THREE.join(' ') + '</p>' : '') + '<ul class="small db-form">' + d.opps.map(function (p) { var f = d.form[p]; return '<li><b>' + esc(S.parties[p].leader) + '</b>: ' + (f > 1.15 ? '<span class="down">в силна форма тази вечер</span>' : f < .85 ? '<span class="up">в слаба форма тази вечер</span>' : 'в обичайна форма') + '. ' + (D.LEAD[p] || { about: '' }).about + '</li>'; }).join('') + '<li>Подготовка: ниво ' + d.prep + ' от 2, ' + (d.spar ? 'с тренировка' : 'без тренировка') + '.</li></ul></div><h3 class="small">Залата в началото</h3>' + aud() + '<div class="db-bar">' + U.btn('Правила', 'data-rules', { icon: 'circle-help', cls: 'ghost' }) + U.btn('Започваме', 'data-next', { icon: 'mic', cls: 'primary big' }) + '</div>';
    else if (it.ui === 'reveal') h = head() + question(e.r, e.x) + stage(e) + aud(e) + reveal(e) + '<div class="db-bar">' + U.btn(d.over ? 'Край на дебата' : e.r !== d.r ? 'Следваща тема' : 'Нататък', 'data-next', { icon: 'arrow-right', cls: 'primary big' }) + '</div>';
    else h = head() + question(d.r, d.x) + stage(null) + aud() + pos() + cards() + '<div class="db-bar">' + detail() + '<button type="button" class="btn ghost" data-swap' + (d.swaps ? '' : ' disabled') + ' data-tip="Връщаш цялата ръка и теглиш нова. Клавиш 0.">' + U.icon('refresh-cw') + '<span>Смени картите (още ' + d.swaps + ')</span></button>' + U.btn('Изиграй', 'data-play', { icon: 'mic', cls: 'primary big', disabled: sel === null && D.legal(S, d).some(function (l) { return l.card; }) }) + '</div>';
    root.innerHTML = '<div class="db ' + it.ui + '">' + h + '</div>';
    var f = focus && root.querySelector(focus); (f || root).focus({ preventScroll: true }); if (f && f.dataset.card && f.scrollIntoView) f.scrollIntoView({ block: 'nearest' });
  }
  function top() { var s = root.closest('.scene'); if (s) s.scrollTop = 0; }
  function pick(id) { if (!D.legal(S, d).some(function (l) { return l.card === id; })) return; if (sel === id) return play(); sel = id; snd('tick'); draw('[data-card="' + id + '"]'); }
  function play() { if (it.ui !== 'play') return; var any = D.legal(S, d).some(function (l) { return l.card; }); if (sel === null && any) return; var e = D.play(S, d, { card: any ? sel : 0, opp: d.target }); if (!e) return; sel = null; it.ui = 'reveal'; save(); snd(e.gaffe || e.sum < -1.2 ? 'bad' : e.sum > 1.2 ? 'good' : 'act'); draw('[data-next]'); top(); }
  function next() { if (it.ui === 'end') return done(); if (it.ui === 'intro') it.ui = 'play'; else if (d.over) { it.ui = 'end'; D.finish(S, d); snd(d.res.win === 'win' ? 'good' : 'act'); } else it.ui = 'play'; save(); draw(); top(); }
  function swap() { if (it.ui === 'play' && D.swap(S, d)) { sel = null; save(); draw(); } }
  function aim(p) { d.target = p; draw('[data-opp="' + p + '"]'); }
  U.on(root, 'click', '[data-card]', function (b) { pick(+b.dataset.card); }); U.on(root, 'click', '[data-play]', play); U.on(root, 'click', '[data-next]', next); U.on(root, 'click', '[data-swap]', swap);
  U.on(root, 'click', '[data-rules]', function () { rules(S, d); }); U.on(root, 'click', '[data-opp]', function (b) { aim(b.dataset.opp); });
  document.addEventListener('keydown', function key(ev) {
    if (!root.isConnected) return document.removeEventListener('keydown', key); if (document.querySelector('.modal') || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
    var a = document.activeElement, n = ev.key;
    if (n === 'Enter') { if (a && a.closest('[data-rules],[data-swap],[data-opp],[data-next],[data-play]')) return; ev.preventDefault(); if (it.ui === 'play') { if (a && a.dataset.card && +a.dataset.card !== sel) return pick(+a.dataset.card); play(); } else next(); return; }
    if (it.ui !== 'play') return; if (/^[1-6]$/.test(n) && d.hand[n - 1]) { ev.preventDefault(); pick(d.hand[n - 1].id); } if (n === '0') swap();
    if (d.opps.length > 1 && (n === 'ArrowLeft' || n === 'ArrowRight')) { ev.preventDefault(); var i = d.opps.indexOf(d.target); aim(d.opps[(i + (n === 'ArrowRight' ? 1 : d.opps.length - 1)) % d.opps.length]); }
  });
  draw(); if (it.ui === 'intro') save();
};

/* ---- Край ---- */
function ending(S, d, r) {
  var W = { win: ['Партията печели дебата', 'up'], loss: ['Партията губи дебата', 'down'], draw: ['Без ясен победител', ''] }[r.win], max = Math.max.apply(null, r.why.map(function (w) { return Math.abs(w.v); }).concat(1));
  return '<div class="db-end"><h2 class="' + W[1] + '">' + W[0] + '</h2><p>Спечелени групи: <b>' + r.won + '</b>, загубени: <b>' + r.lost + '</b>, колебаещи се: <b>' + (4 - r.won - r.lost) + '</b>. Общ резултат <b>' + G.sign(r.score, 1) + '</b>.</p>' +
    '<div class="grid"><section class="card"><h3>Кого в залата спечели</h3><ul class="db-fin">' + d.aud.map(function (g) { var x = r.groups[g]; return '<li>' + U.icon(group(g).icon) + '<span class="nm">' + group(g).name + '</span>' + spark(d, g, 150, 40) + '<b class="' + tone(x.mood) + '">' + i1(x.mood) + '</b><span class="' + (x.v > 0 ? 'up' : x.v < 0 ? 'down' : 'muted') + '">' + (x.v > 0 ? 'спечелена' : x.v < 0 ? 'загубена' : 'колебае се') + '</span></li>'; }).join('') + '</ul></section>' +
    '<section class="card"><h3>Какво наклони везните</h3><ul class="db-w">' + r.why.map(function (w) { return '<li><span>' + w.t + '</span><b class="' + tone(w.v) + '">' + G.sign(w.v, 1) + '</b><span class="mb"><i class="' + (w.v < 0 ? 'down' : 'up') + '" style="' + (w.v < 0 ? 'right:50%' : 'left:50%') + ';width:' + Math.abs(w.v) / max * 50 + '%"></i></span></li>'; }).join('') + '<li class="tot"><b>Общо</b><b>' + G.sign(G.sum(r.why.map(function (w) { return w.v; })), 1) + '</b></li></ul><p class="small db-tip">' + U.icon('lightbulb') + ' ' + r.tip + '</p></section></div>' +
    (r.clip ? '<figure class="card db-clip">' + U.icon(r.clip.bad ? 'triangle-alert' : 'play') + '<div><b>' + (r.clip.bad ? 'Гафът, който всички споделят' : 'Клипът на вечерта') + '</b><blockquote>„' + r.clip.e.line + '“</blockquote><figcaption class="small muted">' + issue(r.clip.e.issue).name + ', рунд ' + (r.clip.e.r + 1) + '</figcaption></div></figure>' : '') +
    '<section class="card"><h3>Решаващите размени</h3><ul class="stack db-turn">' + r.turning.map(function (e) { return '<li><b class="' + tone(e.sum) + '">' + G.sign(e.sum, 1) + '</b><span>' + issue(e.issue).name + ': „' + T[e.my].name + '“ срещу „' + T[e.their].name + '“' + (d.opps.length > 1 ? ' на ' + esc(S.parties[e.opp].leader) : '') + '. <span class="muted small">' + e.notes.map(function (n) { return n.t; }).join('. ') + '</span></span></li>'; }).join('') + '</ul></section>' +
    (r.notes.length ? '<ul class="small db-notes">' + r.notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' : '') + '<h3>Последици</h3>' + U.chips(S, r.fx) + '<div class="db-bar">' + U.btn('Към щаба', 'data-next', { icon: 'arrow-right', cls: 'primary big' }) + '</div></div>';
}
})();
